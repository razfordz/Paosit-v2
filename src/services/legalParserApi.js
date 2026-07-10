import { generateJsonLogic } from "../utils/jsonLogicGenerator";

const LEGAL_PARSER_ENDPOINT = "/api/legal-parser";

const FIELD_LABELS = {
  age: "อายุ",
  province: "จังหวัด",
  income: "รายได้",
  district: "เขต",
  occupation: "อาชีพ",
  disability_status: "สถานะความพิการ",
};

const OPERATOR_LABELS = {
  "==": "=",
  "===": "=",
  ">=": "≥",
  "<=": "≤",
  ">": ">",
  "<": "<",
};

const formatValue = (field, value) => {
  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "boolean") {
    return value ? "ใช่" : "ไม่ใช่";
  }

  if (field === "age" && typeof value === "number") {
    return `${value} ปี`;
  }

  return String(value);
};

const formatCondition = (condition) => {
  if (typeof condition === "string") {
    return condition;
  }

  if (!condition || typeof condition !== "object") {
    return "";
  }

  if (condition.label || condition.condition) {
    return condition.label || condition.condition;
  }

  const { field, operator, value } = condition;

  if (!field || !operator || value === undefined) {
    return Object.values(condition).filter(Boolean).join(" ");
  }

  const fieldLabel = FIELD_LABELS[field] || field;
  const operatorLabel = OPERATOR_LABELS[operator] || operator;

  return `${fieldLabel} ${operatorLabel} ${formatValue(field, value)}`;
};

const toList = (value) => {
  if (!value) {
    return [];
  }

  const items = Array.isArray(value) ? value : [value];

  return items.map(formatCondition).filter(Boolean);
};

const normalizeParserResponse = (payload, sourceText) => {
  const rule = payload?.rule || payload;
  const title = rule?.title || rule?.ruleName || rule?.name || "AI Parsed Rule";
  const eligibilityConditions = rule?.eligibility_conditions || rule?.conditions;

  return {
    id: rule?.id || `legal-rule-${Date.now()}`,
    name: title,
    title,
    sourceText,
    summary: rule?.summary || "",
    eligibilityConditions: Array.isArray(eligibilityConditions)
      ? eligibilityConditions
      : [],
    conditions: toList(eligibilityConditions),
    missingInformation: toList(
      rule?.missing_information || rule?.missingInformation,
    ),
    jsonLogic: generateJsonLogic(eligibilityConditions),
    confidence:
      typeof rule?.confidence === "number" && rule.confidence <= 1
        ? Math.round(rule.confidence * 100)
        : rule?.confidence ?? null,
    parsedAt: new Date().toISOString(),
  };
};

export async function parseLegalText(text) {
  const sourceText = text.trim();

  if (!sourceText) {
    throw new Error("กรุณาวางข้อความกฎหมายก่อนวิเคราะห์");
  }

  const response = await fetch(LEGAL_PARSER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text: sourceText }),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.error?.message || "ไม่สามารถวิเคราะห์กฎหมายได้ในขณะนี้",
    );
  }

  return normalizeParserResponse(payload, sourceText);
}
