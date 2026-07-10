import { useMemo, useState } from "react";
import PageLayout from "../components/layout/PageLayout";
import { collectApprovedRules } from "../utils/approvedRuleRepository/approvedRuleRepository";
import { buildBenefitsDatabase } from "../utils/benefitDatabase/benefitsDatabase";
import { runMockCitizenMatching } from "../utils/mockCitizenMatching/matchingEngine";
import { mockCitizens } from "../utils/mockCitizenMatching/mockCitizens";

const demoApprovedDrafts = [
  {
    draftId: "elderly-allowance-rule",
    ruleDraftType: "ELIGIBILITY_RULE_DRAFT",
    status: "APPROVED",
    requiresHumanReview: true,
    reviewStatus: "APPROVED",
    reviewer: "Demo Officer",
    reviewedAt: "2026-07-10T00:00:00.000Z",
    reviewComment: "Approved for mock matching demo.",
    approvalLocked: true,
    reviewReasons: [],
    conditions: [
      {
        field: "age",
        operator: ">=",
        value: 60,
        unit: "year",
        sourceCandidateType: "AGE",
        evidence: "ผู้สูงอายุ หมายความว่า บุคคลซึ่งมีอายุเกินหกสิบปีบริบูรณ์ขึ้นไป",
        sourceArticle: "มาตรา ๓",
        sourceLaw: "พระราชบัญญัติผู้สูงอายุ",
        matchedPattern: "AGE_MINIMUM",
      },
      {
        field: "nationality",
        operator: "=",
        value: "TH",
        sourceCandidateType: "NATIONALITY",
        evidence: "และมีสัญชาติไทย",
        sourceArticle: "มาตรา ๓",
        sourceLaw: "พระราชบัญญัติผู้สูงอายุ",
        matchedPattern: "NATIONALITY_TH",
      },
    ],
    derivedFrom: {
      law: "พระราชบัญญัติผู้สูงอายุ",
      article: "มาตรา ๓",
      evidence: [
        "ผู้สูงอายุ หมายความว่า บุคคลซึ่งมีอายุเกินหกสิบปีบริบูรณ์ขึ้นไปและมีสัญชาติไทย",
      ],
    },
    confidence: 0.92,
    confidenceReason: "Approved deterministic eligibility conditions.",
  },
  {
    draftId: "disability-allowance-rule",
    ruleDraftType: "ELIGIBILITY_RULE_DRAFT",
    status: "APPROVED",
    requiresHumanReview: true,
    reviewStatus: "APPROVED",
    reviewer: "Demo Officer",
    reviewedAt: "2026-07-10T00:00:00.000Z",
    reviewComment: "Approved for mock matching demo.",
    approvalLocked: true,
    reviewReasons: [],
    conditions: [
      {
        field: "disabilityStatus",
        operator: "=",
        value: true,
        sourceCandidateType: "DISABILITY_STATUS",
        evidence: "คนพิการมีสิทธิได้รับสวัสดิการตามหลักเกณฑ์",
        sourceArticle: "มาตรา ๒๐",
        sourceLaw: "พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการ",
        matchedPattern: "DISABILITY_STATUS",
      },
      {
        field: "nationality",
        operator: "=",
        value: "TH",
        sourceCandidateType: "NATIONALITY",
        evidence: "ผู้มีสัญชาติไทย",
        sourceArticle: "มาตรา ๒๐",
        sourceLaw: "พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการ",
        matchedPattern: "NATIONALITY_TH",
      },
    ],
    derivedFrom: {
      law: "พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการ",
      article: "มาตรา ๒๐",
      evidence: ["คนพิการมีสิทธิได้รับสวัสดิการตามหลักเกณฑ์"],
    },
    confidence: 0.9,
    confidenceReason: "Approved deterministic disability status condition.",
  },
];

const demoBenefitInputs = [
  {
    benefitId: "elderly-allowance",
    title: "เบี้ยยังชีพผู้สูงอายุ",
    category: "income-support",
    description: "สิทธิประโยชน์สำหรับผู้สูงอายุที่เข้าเกณฑ์ตามกฎหมาย",
    sourceLaw: "พระราชบัญญัติผู้สูงอายุ",
    sourceArticles: ["มาตรา ๓", "มาตรา ๑๑"],
    linkedApprovedRuleIds: ["approved-elderly-allowance-rule"],
    agency: "องค์กรปกครองส่วนท้องถิ่น",
    evidence: [
      "ผู้สูงอายุ หมายความว่า บุคคลซึ่งมีอายุเกินหกสิบปีบริบูรณ์ขึ้นไปและมีสัญชาติไทย",
      "ผู้สูงอายุมีสิทธิได้รับการช่วยเหลือจากรัฐ",
    ],
  },
  {
    benefitId: "disability-allowance",
    title: "เบี้ยความพิการ",
    category: "disability-support",
    description: "สิทธิประโยชน์สำหรับคนพิการที่ผ่านการตรวจสอบโดยเจ้าหน้าที่",
    sourceLaw: "พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการ",
    sourceArticles: ["มาตรา ๒๐"],
    linkedApprovedRuleIds: ["approved-disability-allowance-rule"],
    agency: "องค์กรปกครองส่วนท้องถิ่น",
    evidence: ["คนพิการมีสิทธิได้รับสวัสดิการตามหลักเกณฑ์"],
  },
];

const statusStyles = {
  ELIGIBLE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  NOT_ELIGIBLE: "border-slate-200 bg-slate-50 text-slate-700",
  NEEDS_MANUAL_REVIEW: "border-amber-200 bg-amber-50 text-amber-800",
  MISSING_PROFILE_DATA: "border-rose-200 bg-rose-50 text-rose-800",
};

const fieldLabels = {
  age: "Age",
  nationality: "Nationality",
  disabilityStatus: "Disability",
  houseRegistration: "House Registration",
  incomeLevel: "Income Level",
  employmentStatus: "Employment",
  hasChildren: "Has Children",
  childCount: "Children",
  district: "District",
};

const formatValue = (value) => {
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return value ?? "Missing";
};

const ConditionList = ({ title, items, tone }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {title}
    </p>
    <div className="mt-2 grid gap-2">
      {items.length ? (
        items.map((condition) => (
          <div
            className={`rounded-2xl border px-3 py-2 text-sm ${tone}`}
            key={`${condition.sourceRuleId}-${condition.field}-${condition.evidence}`}
          >
            <p className="font-semibold text-slate-950">
              {condition.field} {condition.operator}{" "}
              {formatValue(condition.expectedValue)}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Actual: {formatValue(condition.actualValue)} ·{" "}
              {condition.sourceArticle}
            </p>
          </div>
        ))
      ) : (
        <p className="rounded-2xl border border-slate-100 bg-white/70 px-3 py-2 text-sm text-slate-500">
          None
        </p>
      )}
    </div>
  </div>
);

function MockMatchingDemo() {
  const [selectedCitizenId, setSelectedCitizenId] = useState(
    mockCitizens[0]?.citizenId || "",
  );

  const { approvedRules, benefits, results } = useMemo(() => {
    const approvedRuleResult = collectApprovedRules(demoApprovedDrafts);
    const benefitDatabase = buildBenefitsDatabase(
      demoBenefitInputs,
      approvedRuleResult.approvedRules,
    );
    const matchingResult = runMockCitizenMatching({
      citizens: mockCitizens,
      benefits: benefitDatabase.benefits,
      approvedRules: approvedRuleResult.approvedRules,
    });

    return {
      approvedRules: approvedRuleResult.approvedRules,
      benefits: benefitDatabase.benefits,
      results: matchingResult.results,
    };
  }, []);

  const selectedCitizen = mockCitizens.find(
    (citizen) => citizen.citizenId === selectedCitizenId,
  );
  const selectedResults = results.filter(
    (result) => result.citizenId === selectedCitizenId,
  );

  const getBenefit = (benefitId) =>
    benefits.find((benefit) => benefit.benefitId === benefitId);

  return (
    <PageLayout>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fcff_0%,#eef9ff_48%,#ffffff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(34,211,238,0.16),transparent_34%),radial-gradient(circle_at_16%_72%,rgba(59,130,246,0.11),transparent_32%)]" />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 sm:px-8 lg:px-12">
        <header className="max-w-4xl">
          <p className="text-badge font-semibold uppercase text-cyan-700">
            Developer Demo
          </p>
          <h1 className="mt-4 font-thai text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
            Mock Citizen Matching
          </h1>
          <p className="mt-5 max-w-3xl font-thai text-body-copy text-slate-600">
            ทดสอบการจับคู่ประชาชนจำลองกับสิทธิ์ที่พร้อมใช้ โดยใช้เฉพาะ Rule
            ที่ผ่านการอนุมัติแล้ว
          </p>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[1.5rem] border border-white/80 bg-white/70 p-5 shadow-glass backdrop-blur-2xl">
            <p className="text-3xl font-bold text-slate-950">
              {mockCitizens.length}
            </p>
            <p className="mt-1 font-thai text-sm text-slate-600">
              Mock Citizens
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-white/80 bg-white/70 p-5 shadow-glass backdrop-blur-2xl">
            <p className="text-3xl font-bold text-slate-950">
              {benefits.length}
            </p>
            <p className="mt-1 font-thai text-sm text-slate-600">
              Ready Benefits
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-white/80 bg-white/70 p-5 shadow-glass backdrop-blur-2xl">
            <p className="text-3xl font-bold text-slate-950">
              {approvedRules.length}
            </p>
            <p className="mt-1 font-thai text-sm text-slate-600">
              Approved Rules
            </p>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <section className="rounded-[2rem] border border-white/80 bg-white/70 p-6 shadow-glass backdrop-blur-2xl">
            <p className="text-sm font-semibold text-cyan-700">
              Citizen Selector
            </p>
            <div className="mt-4 grid gap-3">
              {mockCitizens.map((citizen) => (
                <button
                  className={`rounded-2xl border px-4 py-4 text-left transition duration-300 hover:scale-[1.01] ${
                    selectedCitizenId === citizen.citizenId
                      ? "border-cyan-200 bg-cyan-50/80 shadow-soft"
                      : "border-white/80 bg-white/75"
                  }`}
                  key={citizen.citizenId}
                  onClick={() => setSelectedCitizenId(citizen.citizenId)}
                  type="button"
                >
                  <p className="font-thai text-base font-bold text-slate-950">
                    {citizen.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {citizen.citizenId} · {citizen.district}
                  </p>
                </button>
              ))}
            </div>

            {selectedCitizen ? (
              <div className="mt-6 rounded-3xl border border-cyan-100 bg-white/75 p-5">
                <p className="text-sm font-semibold text-cyan-700">
                  Citizen Profile
                </p>
                <div className="mt-4 grid gap-2 text-sm text-slate-700">
                  {Object.entries(fieldLabels).map(([field, label]) => (
                    <div
                      className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-3 py-2"
                      key={field}
                    >
                      <span>{label}</span>
                      <span className="font-semibold text-slate-950">
                        {formatValue(selectedCitizen[field])}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
            <p className="text-sm font-semibold text-cyan-700">
              Matched Benefits
            </p>
            <div className="mt-5 grid gap-4">
              {selectedResults.map((result) => {
                const benefit = getBenefit(result.benefitId);

                return (
                  <article
                    className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-soft"
                    key={`${result.citizenId}-${result.benefitId}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-thai text-xl font-bold text-slate-950">
                          {benefit?.title || result.benefitId}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {benefit?.sourceLaw} ·{" "}
                          {benefit?.sourceArticles.join(", ")}
                        </p>
                      </div>
                      <span
                        className={`w-fit rounded-full border px-3 py-1 text-xs font-bold ${statusStyles[result.status]}`}
                      >
                        {result.status}
                      </span>
                    </div>

                    {result.reviewReasons.length ? (
                      <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        {result.reviewReasons.map((reason) => (
                          <p key={reason}>{reason}</p>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                      <ConditionList
                        items={result.matchedConditions}
                        title="Matched Conditions"
                        tone="border-emerald-100 bg-emerald-50"
                      />
                      <ConditionList
                        items={result.failedConditions}
                        title="Failed Conditions"
                        tone="border-rose-100 bg-rose-50"
                      />
                    </div>

                    <div className="mt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Evidence From Law / Article
                      </p>
                      <div className="mt-2 grid gap-2">
                        {result.evidence.map((item) => (
                          <p
                            className="rounded-2xl border border-cyan-50 bg-cyan-50/70 px-3 py-2 font-thai text-sm leading-6 text-slate-700"
                            key={item}
                          >
                            {item}
                          </p>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </PageLayout>
  );
}

export default MockMatchingDemo;
