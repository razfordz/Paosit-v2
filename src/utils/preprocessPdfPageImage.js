const CONTRAST_FACTOR = 1.35;
const THRESHOLD = 180;

const clamp = (value) => Math.max(0, Math.min(255, value));

export function preprocessPdfPageImage(canvas) {
  const processedCanvas = document.createElement("canvas");
  const processedContext = processedCanvas.getContext("2d", { alpha: false });
  const sourceContext = canvas.getContext("2d", { willReadFrequently: true });

  if (!processedContext || !sourceContext) {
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
    const binary = contrasted >= THRESHOLD ? 255 : 0;

    data[index] = binary;
    data[index + 1] = binary;
    data[index + 2] = binary;
    data[index + 3] = 255;
  }

  processedContext.putImageData(imageData, 0, 0);

  return processedCanvas;
}
