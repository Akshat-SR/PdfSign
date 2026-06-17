export function screenToPdf({ screenX, screenY, renderedWidth, renderedHeight, originalWidth, originalHeight }) {
  const pdfX = (screenX / renderedWidth) * originalWidth;
  const pdfY = (screenY / renderedHeight) * originalHeight;
  return {
    x: Math.round(pdfX * 100) / 100,
    y: Math.round(pdfY * 100) / 100,
  };
}

export function pdfToScreen({ pdfX, pdfY, renderedWidth, renderedHeight, originalWidth, originalHeight, badgeHeight = 22 }) {
  const left = (pdfX / originalWidth) * renderedWidth;
  const top = renderedHeight - (pdfY / originalHeight) * renderedHeight - badgeHeight;
  return {
    left: Math.max(0, Math.round(left)),
    top: Math.max(0, Math.round(top)),
  };
}
