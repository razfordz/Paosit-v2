import express from "express";
import dotenv from "dotenv";

dotenv.config();
const PORT = process.env.PORT || 3001;
const TYPHOON_API_URL = "https://api.opentyphoon.ai/v1/chat/completions";
const TYPHOON_MODEL = "typhoon-v2.5-30b-a3b-instruct";

const app = express();

const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174"
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  return next();
});

app.use(express.json({ limit: "1mb" }));

const buildTyphoonPayload = (text) => ({
  model: TYPHOON_MODEL,
  temperature: 0.1,
  messages: [
    {
      role: "system",
      content:
        "You are an AI legal parser for Thai welfare regulations. Extract eligibility rules only. AI does not approve welfare. Return valid JSON only with keys: title, summary, eligibility_conditions, missing_information, confidence.",
    },
    {
      role: "user",
      content: `Convert this Thai legal or welfare text into structured eligibility rules:\n\n${text}`,
    },
  ],
});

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

app.post("/api/legal-parser", async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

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
      console.error("Typhoon API request failed", {
        status: response.status,
        body: details,
      });

      return res.status(502).json({
        error: {
          message: "Typhoon API request failed.",
        },
      });
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    const parsedRule = extractJson(content);

    return res.json(parsedRule);
  } catch (error) {
    console.error("Legal parser proxy error", error);

    return res.status(500).json({
      error: {
        message: "Unable to parse legal text.",
      },
    });
  }
});

app.listen(PORT, () => {
  console.log(`Legal parser proxy listening on port ${PORT}`);
});
