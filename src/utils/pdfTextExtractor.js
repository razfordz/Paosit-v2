import { preprocessPdfPageImage } from "./preprocessPdfPageImage.js";

let pdfjsLibPromise;
let tesseractPromise;
const OCR_RENDER_SCALE = 3;

const OCR_NOT_ENABLED_MESSAGE =
  "ยังไม่ได้เปิดใช้งาน OCR กรุณาคัดลอกข้อความจาก PDF มาวางก่อน";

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
        throw new Error(OCR_NOT_ENABLED_MESSAGE);
      }

      return { recognize };
    });
  }

  return tesseractPromise;
};

const validatePdfFile = (file) => {
  if (!file) {
    throw new Error("ไม่พบไฟล์ PDF");
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    throw new Error("กรุณาเลือกไฟล์ PDF");
  }
};

export async function extractTextFromPdf(file) {
  validatePdfFile(file);

  try {
    const pdfjsLib = await loadPdfjs();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pageTexts = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const text = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .trim();

      if (text) {
        pageTexts.push(text);
      }
    }

    return pageTexts.join("\n\n").trim();
  } catch (error) {
    throw new Error(error?.message || "ไม่สามารถอ่านข้อความจากไฟล์ PDF ได้");
  }
}

export async function extractTextFromScannedPdf(file) {
  validatePdfFile(file);

  if (typeof document === "undefined") {
    throw new Error(OCR_NOT_ENABLED_MESSAGE);
  }

  try {
    const pdfjsLib = await loadPdfjs();
    const { recognize } = await loadTesseract();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pageTexts = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: OCR_RENDER_SCALE });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { alpha: false });

      if (!context) {
        throw new Error(OCR_NOT_ENABLED_MESSAGE);
      }

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      await page.render({ canvasContext: context, viewport }).promise;

      console.log("OCR render scale", OCR_RENDER_SCALE);
      console.log("original image size", {
        page: pageNumber,
        width: canvas.width,
        height: canvas.height,
      });

      const processedCanvas = preprocessPdfPageImage(canvas);

      console.log("processed image size", {
        page: pageNumber,
        width: processedCanvas.width,
        height: processedCanvas.height,
      });

      const result = await recognize(processedCanvas, "tha+eng");
      const text = result?.data?.text?.trim();

      console.log("OCR character count per page", {
        page: pageNumber,
        characters: text?.length || 0,
      });

      if (text) {
        pageTexts.push(text);
      }

      canvas.width = 0;
      canvas.height = 0;
      processedCanvas.width = 0;
      processedCanvas.height = 0;
    }

    return pageTexts.join("\n\n").trim();
  } catch (error) {
    throw new Error(error?.message || OCR_NOT_ENABLED_MESSAGE);
  }
}
