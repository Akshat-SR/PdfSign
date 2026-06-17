import { useEffect, useMemo, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { AlertCircle } from "lucide-react";
import { toAbsoluteUrl } from "../lib/api";
import { pdfToScreen, screenToPdf } from "../utils/pdfCoordinates";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

function PdfPreview({ fileUrl, signatures = [], onCoordinateSelect, interactive = false }) {
  const [numPages, setNumPages] = useState(0);
  const [pageMetrics, setPageMetrics] = useState({});
  const [containerWidth, setContainerWidth] = useState(720);

  useEffect(() => {
    function updateWidth() {
      const nextWidth = Math.min(window.innerWidth - 120, 760);
      setContainerWidth(Math.max(nextWidth, 280));
    }
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    setPageMetrics({});
    setNumPages(0);
  }, [fileUrl]);

  const groupedSignatures = useMemo(() => {
    return signatures.reduce((acc, signature) => {
      const key = signature.pageNumber;
      acc[key] ||= [];
      acc[key].push(signature);
      return acc;
    }, {});
  }, [signatures]);

  if (!fileUrl) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/30 p-6 text-sm text-slate-400">
        Select a document to preview the PDF and place signature markers.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Document
        file={toAbsoluteUrl(fileUrl)}
        onLoadSuccess={({ numPages: loadedPages }) => setNumPages(loadedPages)}
        loading={<div className="rounded-3xl bg-slate-950/50 p-6 text-sm text-slate-400">Loading PDF preview...</div>}
        error={
          <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-200">
            Unable to render this PDF preview in the browser.
          </div>
        }
      >
        {Array.from({ length: numPages }, (_, index) => {
          const pageNumber = index + 1;
          const metrics = pageMetrics[index];
          const pageSignatures = groupedSignatures[index] ?? [];

          return (
            <div
              key={`page_${pageNumber}`}
              className={`relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/80 p-4 ${interactive ? "cursor-crosshair" : ""}`}
              onClick={(event) => {
                if (!interactive || !onCoordinateSelect || !metrics) {
                  return;
                }
                const currentTarget = event.currentTarget.querySelector("[data-page-surface]");
                if (!currentTarget) {
                  return;
                }
                const rect = currentTarget.getBoundingClientRect();
                const rawX = event.clientX - rect.left;
                const rawY = event.clientY - rect.top;
                const screenX = Math.max(0, Math.round(rawX));
                const screenY = Math.max(0, Math.round(rect.height - rawY));
                const { x, y } = screenToPdf({
                  screenX,
                  screenY,
                  renderedWidth: metrics.renderedWidth,
                  renderedHeight: metrics.renderedHeight,
                  originalWidth: metrics.originalWidth,
                  originalHeight: metrics.originalHeight,
                });
                onCoordinateSelect({ x, y, pageNumber: index });
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium text-white">Page {pageNumber}</p>
                {interactive ? (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Click to capture coordinates
                  </div>
                ) : null}
              </div>
              <div className="relative inline-block" data-page-surface>
                <Page
                  pageNumber={pageNumber}
                  width={containerWidth}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  onRenderSuccess={(page) => {
                    setPageMetrics((current) => ({
                      ...current,
                      [index]: {
                        renderedWidth: page.width,
                        renderedHeight: page.height,
                        originalWidth: page.originalWidth,
                        originalHeight: page.originalHeight,
                      },
                    }));
                  }}
                />
                {metrics ? (
                  <div className="pointer-events-none absolute inset-0">
                    {pageSignatures.map((signature) => {
                      const { left, top } = pdfToScreen({
                        pdfX: signature.x,
                        pdfY: signature.y,
                        renderedWidth: metrics.renderedWidth,
                        renderedHeight: metrics.renderedHeight,
                        originalWidth: metrics.originalWidth,
                        originalHeight: metrics.originalHeight,
                      });
                      return (
                        <div
                          key={signature.id}
                          className="absolute rounded-xl border border-sky-400/50 bg-sky-500/15 px-2 py-1 text-[11px] text-sky-100 shadow-lg shadow-sky-900/30"
                          style={{ left, top }}
                        >
                          {signature.signerName}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </Document>
    </div>
  );
}

export default PdfPreview;
