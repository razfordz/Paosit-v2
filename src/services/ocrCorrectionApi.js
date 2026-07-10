const OCR_CORRECTION_ENDPOINT = "/api/ocr-correction";

export async function correctOcrText(text) {
  const sourceText = text.trim();

  if (!sourceText) {
    return "";
  }

  const response = await fetch(OCR_CORRECTION_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: sourceText,
    }),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.error?.message || "Unable to correct OCR text.",
    );
  }

  return typeof payload?.correctedText === "string"
    ? payload.correctedText.trim()
    : "";
}
