const TYPHOON_API_URL = "https://api.opentyphoon.ai/v1/chat/completions";
const TYPHOON_MODEL = "typhoon-v2.5-30b-a3b-instruct";
const MAX_TYPHOON_TEXT_LENGTH = 6000;

const RELEVANT_LEGAL_KEYWORDS = [
  "หลักเกณฑ์",
  "เงื่อนไข",
  "วิธีการจ่ายเงิน",
  "ขอทบทวนเป็น",
  "กรณีที่",
  "ให้ความช่วยเหลือ",
  "ครัวเรือนละ",
  "บาท",
  "ผู้มีสิทธิ์",
  "พื้นที่",
  "จังหวัด",
  "เขต",
];

const NOISY_LINE_PATTERNS = [
  /NT\s+by\s+TA/i,
  /\bXm\b/i,
  /\bep\b/i,
  /โทรศัพท์/i,
  /โทรสาร/i,
  /ไปรษณีย์อิเล็กทรอนิกส์/i,
  /ขอแสดงความนับถือ/i,
  /ลายเซ็น/i,
];

const buildTyphoonPayload = (text) => ({
  model: TYPHOON_MODEL,
  temperature: 0.1,
  messages: [
    {
      role: "system",
      content: `You are an AI legal parser for Thai welfare regulations. AI only converts legal text into structured eligibility rules. AI does not approve welfare.

You must always return valid JSON only.
Never return markdown.
Never explain.
Never wrap the response with code fences.

Return exactly this JSON schema:
{
  "title": "",
  "summary": "",
  "eligibility_conditions": [
    {
      "field": "",
      "operator": "",
      "value": "",
      "description": ""
    }
  ],
  "missing_information": [],
  "confidence": 0.0
}

Rules:
- field must be one of these English keys only: age, province, district, income, employment_status, disability_status, child_count.
- operator must be one of these strings only: ==, !=, >=, <=, >, <, in.
- description must be human-readable Thai.
- confidence must be a decimal number from 0 to 1.
- If information is missing or ambiguous, include it in missing_information as Thai strings.
- Geographic Extraction Rules:
  - If the legal text explicitly mentions both district (เขต) and province (จังหวัด/กรุงเทพมหานคร), always extract BOTH as separate eligibility_conditions.
  - Example input: "เขตบางนา กรุงเทพมหานคร"
  - Example output eligibility_conditions:
    [
      {
        "field": "district",
        "operator": "==",
        "value": "บางนา",
        "description": "มีภูมิลำเนาอยู่ในเขตบางนา"
      },
      {
        "field": "province",
        "operator": "==",
        "value": "กรุงเทพมหานคร",
        "description": "มีภูมิลำเนาอยู่ในกรุงเทพมหานคร"
      }
    ]
  - Do not merge district and province into one condition.
  - Never omit province if it is explicitly mentioned.
- Return JSON only.`,
    },
    {
      role: "user",
      content: `Convert this Thai legal or welfare text into structured eligibility rules:\n\n${text}`,
    },
  ],
});

const getMessageContent = (data) => {
  const content = data?.choices?.[0]?.message?.content;

  if (!content || typeof content !== "string") {
    throw new Error("Typhoon response did not include message content.");
  }

  return content.trim();
};

const extractJson = (content) => {
  if (!content || typeof content !== "string") {
    throw new Error("Typhoon response did not include message content.");
  }

  const trimmed = content.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const jsonMatch = trimmed.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error("Typhoon response was not valid JSON.");
    }

    return JSON.parse(jsonMatch[0]);
  }
};

const toList = (value) => {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
};

const normalizeRule = (rule) => ({
  title: rule?.title || rule?.ruleName || rule?.name || "",
  summary: rule?.summary || "",
  eligibility_conditions: toList(
    rule?.eligibility_conditions || rule?.conditions,
  ),
  missing_information: toList(
    rule?.missing_information || rule?.missingInformation,
  ),
  confidence:
    typeof rule?.confidence === "number" ? rule.confidence : 0,
});

const getRequestText = (body) => {
  const parsedBody = typeof body === "string" ? JSON.parse(body || "{}") : body;

  return typeof parsedBody?.text === "string" ? parsedBody.text.trim() : "";
};

const removeNoisyLines = (text) =>
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .filter(
      (line) => !NOISY_LINE_PATTERNS.some((pattern) => pattern.test(line)),
    )
    .join("\n");

const chunkText = (text) =>
  text
    .split(/\n{2,}|(?=ข้อ\s*\d+|มาตรา\s*\d+|หลักเกณฑ์|เงื่อนไข|กรณีที่)/g)
    .map((section) => section.trim())
    .filter(Boolean);

export const extractRelevantLegalSections = (text) => {
  const cleanedText = removeNoisyLines(text);

  if (cleanedText.length <= MAX_TYPHOON_TEXT_LENGTH) {
    return cleanedText;
  }

  const sections = chunkText(cleanedText);
  const relevantSections = sections
    .map((section, index) => ({
      index,
      section,
      score: RELEVANT_LEGAL_KEYWORDS.reduce(
        (total, keyword) => total + (section.includes(keyword) ? 1 : 0),
        0,
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const selectedSections =
    relevantSections.length > 0
      ? relevantSections.map(({ section }) => section)
      : sections;

  const result = [];
  let currentLength = 0;

  for (const section of selectedSections) {
    const nextLength = currentLength + section.length + (result.length ? 2 : 0);

    if (nextLength > MAX_TYPHOON_TEXT_LENGTH) {
      continue;
    }

    result.push(section);
    currentLength = nextLength;
  }

  if (result.length) {
    return result.join("\n\n");
  }

  const firstRelevantSection = selectedSections[0] || cleanedText;
  return firstRelevantSection.slice(0, MAX_TYPHOON_TEXT_LENGTH);
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: {
        message: "Method not allowed.",
      },
    });
  }

  let text = "";

  try {
    text = getRequestText(req.body);
  } catch {
    return res.status(400).json({
      error: {
        message: "Invalid JSON body.",
      },
    });
  }

  if (!text) {
    return res.status(400).json({
      error: {
        message: "Text is required.",
      },
    });
  }

  if (!process.env.TYPHOON_API_KEY) {
    return res.status(500).json({
      error: {
        message: "Typhoon API key is not configured.",
      },
    });
  }

  try {
    const relevantText = extractRelevantLegalSections(text);

    const response = await fetch(TYPHOON_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TYPHOON_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildTyphoonPayload(relevantText)),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Typhoon API request failed", {
        status: response.status,
        body: details,
      });

      return res.status(502).json({
        error: {
          message: "Unable to parse legal text.",
          reason: "TEXT_TOO_LONG_OR_INVALID_AI_RESPONSE",
        },
      });
    }

    const data = await response.json();
    const content = getMessageContent(data);
    const parsedRule = extractJson(content);

    return res.status(200).json(normalizeRule(parsedRule));
  } catch (error) {
    console.error("Legal parser API error", error);

    return res.status(500).json({
      error: {
        message: "Unable to parse legal text.",
        reason: "TEXT_TOO_LONG_OR_INVALID_AI_RESPONSE",
      },
    });
  }
}
