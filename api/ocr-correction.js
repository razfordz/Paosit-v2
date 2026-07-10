const TYPHOON_API_URL = "https://api.opentyphoon.ai/v1/chat/completions";
const TYPHOON_MODEL = "typhoon-v2.5-30b-a3b-instruct";

const buildTyphoonPayload = (text) => ({
  model: TYPHOON_MODEL,
  temperature: 0.1,
  messages: [
    {
      role: "system",
      content: `You are an expert Thai government document OCR corrector.

The input is OCR text from a scanned Thai government document.

Your task:
- Correct OCR spelling mistakes.
- Fix broken Thai words.
- Merge broken lines into readable official Thai sentences.
- Preserve legal meaning exactly.
- Preserve dates.
- Preserve numbers.
- Preserve money amounts.
- Preserve agency names.
- Preserve province and district names.
- Remove obvious OCR garbage, random symbols, and repeated noise.

Do NOT:
- summarize
- interpret
- extract conditions
- create JSON
- rewrite meaning
- add new information

Return only corrected Thai text.`,
    },
    {
      role: "user",
      content: text,
    },
  ],
});

const getRequestText = (body) => {
  const parsedBody = typeof body === "string" ? JSON.parse(body || "{}") : body;

  return typeof parsedBody?.text === "string" ? parsedBody.text.trim() : "";
};

const getMessageContent = (data) => {
  const content = data?.choices?.[0]?.message?.content;

  if (!content || typeof content !== "string") {
    throw new Error("Typhoon response did not include message content.");
  }

  return content.trim();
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
    const response = await fetch(TYPHOON_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TYPHOON_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildTyphoonPayload(text)),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Typhoon OCR correction request failed", {
        status: response.status,
        body: details,
      });

      return res.status(502).json({
        error: {
          message: "Typhoon OCR correction request failed.",
        },
      });
    }

    const data = await response.json();

    return res.status(200).json({
      correctedText: getMessageContent(data),
    });
  } catch (error) {
    console.error("OCR correction API error", error);

    return res.status(500).json({
      error: {
        message: "Unable to correct OCR text.",
      },
    });
  }
}
