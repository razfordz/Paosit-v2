import type { ApprovedRule } from "../approvedRuleRepository/approvedRuleTypes";
import type {
  CitizenBenefitMatchResult,
  ConditionMatchDetail,
  MatchStatus,
} from "../mockCitizenMatching/matchingTypes";
import { printExplainabilityReport } from "./diagnostics";
import type {
  ExplainabilityResult,
  ExplanationReason,
  ExplanationStatusType,
  MatchingExplanation,
} from "./explanationTypes";

interface BuildMatchExplanationsOptions {
  approvedRules?: readonly ApprovedRule[];
}

const STATUS_COPY: Record<
  MatchStatus,
  {
    explanationStatus: ExplanationStatusType;
    headline: string;
    summary: string;
    nextAction: string;
    fallbackConfidence: number;
  }
> = {
  ELIGIBLE: {
    explanationStatus: "ELIGIBLE_EXPLANATION",
    headline: "คุณเข้าเกณฑ์รับสิทธินี้",
    summary: "ข้อมูลของคุณตรงกับเงื่อนไขที่ผ่านการตรวจสอบแล้ว",
    nextAction: "สามารถนำไปแสดงใน Citizen Dashboard ได้",
    fallbackConfidence: 0.9,
  },
  NOT_ELIGIBLE: {
    explanationStatus: "NOT_ELIGIBLE_EXPLANATION",
    headline: "ยังไม่เข้าเกณฑ์รับสิทธินี้",
    summary: "ข้อมูลบางส่วนยังไม่ตรงกับเงื่อนไขของสิทธิ์นี้",
    nextAction: "สามารถแสดงเหตุผลให้เจ้าหน้าที่หรือประชาชนตรวจสอบได้",
    fallbackConfidence: 0.75,
  },
  NEEDS_MANUAL_REVIEW: {
    explanationStatus: "NEEDS_MANUAL_REVIEW_EXPLANATION",
    headline: "ต้องให้เจ้าหน้าที่ตรวจสอบเพิ่มเติม",
    summary: "บางเงื่อนไขต้องอาศัยการตีความหรือการตรวจสอบโดยเจ้าหน้าที่",
    nextAction: "ส่งต่อให้เจ้าหน้าที่ตรวจสอบก่อนใช้สิทธิ์",
    fallbackConfidence: 0.5,
  },
  MISSING_PROFILE_DATA: {
    explanationStatus: "MISSING_DATA_EXPLANATION",
    headline: "ยังมีข้อมูลประชาชนไม่ครบ",
    summary: "ระบบยังขาดข้อมูลบางรายการที่จำเป็นต่อการตรวจสอบสิทธิ์",
    nextAction: "ขอข้อมูลที่ขาดเพิ่มเติมในขั้นตอนถัดไป",
    fallbackConfidence: 0.4,
  },
};

const FIELD_LABELS: Record<string, string> = {
  age: "อายุ",
  nationality: "สัญชาติ",
  disabilityStatus: "สถานะความพิการ",
  disability_status: "สถานะความพิการ",
  houseRegistration: "ทะเบียนบ้าน",
  house_registration: "ทะเบียนบ้าน",
  income: "รายได้",
  incomeLevel: "ระดับรายได้",
  employmentStatus: "สถานะการทำงาน",
  employment_status: "สถานะการทำงาน",
  hasChildren: "การมีบุตร",
  childCount: "จำนวนบุตร",
  child_count: "จำนวนบุตร",
  district: "เขต",
  residence: "ถิ่นที่อยู่",
};

const formatValue = (value: unknown) => {
  if (typeof value === "boolean") {
    return value ? "ใช่" : "ไม่ใช่";
  }

  return value === null || value === undefined || value === ""
    ? "ไม่พบข้อมูล"
    : String(value);
};

const formatRequiredCondition = (condition: ConditionMatchDetail) =>
  `${condition.field} ${condition.operator} ${formatValue(
    condition.expectedValue,
  )}`;

const getSourceLaw = (
  condition: ConditionMatchDetail,
  approvedRuleById: ReadonlyMap<string, ApprovedRule>,
) => approvedRuleById.get(condition.sourceRuleId)?.law || null;

const conditionToReason = (
  condition: ConditionMatchDetail,
  type: "MATCHED_CONDITION" | "FAILED_CONDITION",
  approvedRuleById: ReadonlyMap<string, ApprovedRule>,
): ExplanationReason => {
  const label = FIELD_LABELS[condition.field] || condition.field;

  return {
    type,
    message:
      type === "MATCHED_CONDITION"
        ? `${label}ของคุณผ่านเกณฑ์`
        : `${label}ของคุณยังไม่ตรงกับเกณฑ์`,
    citizenValue: condition.actualValue,
    requiredCondition: formatRequiredCondition(condition),
    evidence: condition.evidence || null,
    sourceLaw: getSourceLaw(condition, approvedRuleById),
    sourceArticle: condition.sourceArticle,
    approvedRuleId: condition.sourceRuleId,
  };
};

const reviewReasonToExplanationReason = (
  reason: string,
  result: CitizenBenefitMatchResult,
): ExplanationReason => ({
  type: reason.startsWith("Missing profile data:")
    ? "MISSING_PROFILE_DATA"
    : "MANUAL_REVIEW_REASON",
  message: reason,
  citizenValue: null,
  requiredCondition: null,
  evidence: result.evidence[0] || null,
  sourceLaw: null,
  sourceArticle: null,
  approvedRuleId: null,
});

const getConfidence = (
  result: CitizenBenefitMatchResult,
  approvedRuleById: ReadonlyMap<string, ApprovedRule>,
) => {
  const ruleIds = new Set(
    [...result.matchedConditions, ...result.failedConditions].map(
      (condition) => condition.sourceRuleId,
    ),
  );
  const ruleConfidences = [...ruleIds]
    .map((ruleId) => approvedRuleById.get(ruleId)?.confidence)
    .filter((confidence): confidence is number => typeof confidence === "number");

  if (!ruleConfidences.length) {
    return STATUS_COPY[result.status].fallbackConfidence;
  }

  const average =
    ruleConfidences.reduce((sum, confidence) => sum + confidence, 0) /
    ruleConfidences.length;

  return Number(Math.min(Math.max(average, 0), 1).toFixed(2));
};

const hasLegalEvidence = (explanation: MatchingExplanation) =>
  explanation.reasons.some((reason) => Boolean(reason.evidence));

const buildExplanation = (
  result: CitizenBenefitMatchResult,
  approvedRuleById: ReadonlyMap<string, ApprovedRule>,
): MatchingExplanation => {
  const copy = STATUS_COPY[result.status];
  const reasons = [
    ...result.matchedConditions.map((condition) =>
      conditionToReason(condition, "MATCHED_CONDITION", approvedRuleById),
    ),
    ...result.failedConditions.map((condition) =>
      conditionToReason(condition, "FAILED_CONDITION", approvedRuleById),
    ),
    ...result.reviewReasons.map((reason) =>
      reviewReasonToExplanationReason(reason, result),
    ),
  ];

  const explanation: MatchingExplanation = {
    explanationId: `${result.citizenId}-${result.benefitId}-${result.status.toLowerCase()}`,
    citizenId: result.citizenId,
    benefitId: result.benefitId,
    status: copy.explanationStatus,
    originalMatchStatus: result.status,
    headline: copy.headline,
    summary: copy.summary,
    reasons,
    nextAction: copy.nextAction,
    confidence: getConfidence(result, approvedRuleById),
    evidenceStatus: "MISSING_EVIDENCE",
  };

  return {
    ...explanation,
    evidenceStatus: hasLegalEvidence(explanation)
      ? "HAS_LEGAL_EVIDENCE"
      : "MISSING_EVIDENCE",
  };
};

export function buildMatchExplanations(
  matchingResults: readonly CitizenBenefitMatchResult[],
  options: BuildMatchExplanationsOptions = {},
): ExplainabilityResult {
  const approvedRuleById = new Map(
    (options.approvedRules || []).map((rule) => [rule.ruleId, rule]),
  );
  const explanations = matchingResults.map((result) =>
    buildExplanation(result, approvedRuleById),
  );

  printExplainabilityReport(explanations);

  return {
    explanations,
  };
}
