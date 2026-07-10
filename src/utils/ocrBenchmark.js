let pdfjsLibPromise;
let tesseractPromise;

const KEYWORDS = [
  "หลักเกณฑ์",
  "เงื่อนไข",
  "วิธีการจ่ายเงิน",
  "ผู้ประสบภัย",
  "อุทกภัย",
  "ให้ความช่วยเหลือ",
  "ครัวเรือนละ",
  "บาท",
  "จังหวัด",
  "คณะรัฐมนตรี",
];

const SUSPICIOUS_TOKENS = [
  "Xm",
  "UM",
  "vm",
  "Aundy",
  "Cl",
  "Ry",
  "ep",
  "]!",
  "@",
  "«",
  "ow",
];

const BENCHMARK_VARIANTS = [
  {
    variantName: "baseline",
    scale: 3,
    preprocessing: "none",
  },
  {
    variantName: "contrastOnly",
    scale: 3,
    preprocessing: "contrast",
  },
  {
    variantName: "binarized",
    scale: 3,
    preprocessing: "binarized",
  },
  {
    variantName: "highScaleContrast",
    scale: 4,
    preprocessing: "contrast",
  },
];

const CONTRAST_FACTOR = 1.35;
const THRESHOLD = 180;

const clamp = (value) => Math.max(0, Math.min(255, value));

const loadPdfjs = async () => {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.mjs?url"),
    ]).then(([pdfjsLib, worker]) => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = worker.default;

      return pdfjsLib;
    });
  }

  return pdfjsLibPromise;
};

const loadTesseract = async () => {
  if (!tesseractPromise) {
    tesseractPromise = import("tesseract.js").then((module) => {
      const tesseract = module.default || module;
      const recognize = tesseract.recognize || module.recognize;

      if (!recognize) {
        throw new Error("OCR is not available.");
      }

      return { recognize };
    });
  }

  return tesseractPromise;
};

const validatePdfFile = (file) => {
  if (!file) {
    throw new Error("PDF file is required.");
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    throw new Error("Please choose a PDF file.");
  }
};

const createProcessedCanvas = (canvas, mode) => {
  if (mode === "none") {
    return canvas;
  }

  const sourceContext = canvas.getContext("2d", { willReadFrequently: true });
  const processedCanvas = document.createElement("canvas");
  const processedContext = processedCanvas.getContext("2d", { alpha: false });

  if (!sourceContext || !processedContext) {
    return canvas;
  }

  processedCanvas.width = canvas.width;
  processedCanvas.height = canvas.height;

  const imageData = sourceContext.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;

  for (let index = 0; index < data.length; index += 4) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const grayscale = red * 0.299 + green * 0.587 + blue * 0.114;
    const contrasted = clamp((grayscale - 128) * CONTRAST_FACTOR + 128);
    const output = mode === "binarized" && contrasted < THRESHOLD ? 0 : contrasted;
    const value = mode === "binarized" && contrasted >= THRESHOLD ? 255 : output;

    data[index] = value;
    data[index + 1] = value;
    data[index + 2] = value;
    data[index + 3] = 255;
  }

  processedContext.putImageData(imageData, 0, 0);

  return processedCanvas;
};

const countMatches = (text, tokens) =>
  tokens.reduce((total, token) => {
    const pattern = new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    return total + (text.match(pattern)?.length || 0);
  }, 0);

export function calculateTextQualityScore(text) {
  const characterCount = text.length;
  const thaiCharacterCount = text.match(/[\u0e00-\u0e7f]/g)?.length || 0;
  const digitCount = text.match(/\d/g)?.length || 0;
  const keywordHits = countMatches(text, KEYWORDS);
  const suspiciousTokenCount = countMatches(text, SUSPICIOUS_TOKENS);

  return Math.max(
    0,
    Math.round(
      thaiCharacterCount * 0.2 +
        digitCount * 0.4 +
        keywordHits * 25 -
        suspiciousTokenCount * 12 +
        Math.min(characterCount, 10000) * 0.01,
    ),
  );
}

const createBenchmarkResult = (variantName, text) => {
  const characterCount = text.length;
  const thaiCharacterCount = text.match(/[\u0e00-\u0e7f]/g)?.length || 0;
  const digitCount = text.match(/\d/g)?.length || 0;
  const keywordHits = countMatches(text, KEYWORDS);
  const suspiciousTokenCount = countMatches(text, SUSPICIOUS_TOKENS);

  return {
    variantName,
    text,
    characterCount,
    thaiCharacterCount,
    digitCount,
    keywordHits,
    suspiciousTokenCount,
    qualityScore: calculateTextQualityScore(text),
  };
};

const runVariant = async ({ variantName, scale, preprocessing }, pdf, recognize) => {
  const pageTexts = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });

    if (!context) {
      throw new Error("Canvas rendering is not available.");
    }

    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);

    await page.render({ canvasContext: context, viewport }).promise;

    const ocrCanvas = createProcessedCanvas(canvas, preprocessing);
    const result = await recognize(ocrCanvas, "tha+eng");
    const text = result?.data?.text?.trim();

    if (text) {
      pageTexts.push(text);
    }

    canvas.width = 0;
    canvas.height = 0;

    if (ocrCanvas !== canvas) {
      ocrCanvas.width = 0;
      ocrCanvas.height = 0;
    }
  }

  return createBenchmarkResult(variantName, pageTexts.join("\n\n").trim());
};

export async function runOcrBenchmark(file) {
  validatePdfFile(file);

  if (typeof document === "undefined") {
    throw new Error("OCR benchmark must run in a browser environment.");
  }

  const pdfjsLib = await loadPdfjs();
  const { recognize } = await loadTesseract();
  const arrayBuffer = await file.arrayBuffer();
  const results = [];

  for (const variant of BENCHMARK_VARIANTS) {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    results.push(await runVariant(variant, pdf, recognize));
  }

  return results.sort((a, b) => b.qualityScore - a.qualityScore);
}
