// Maersk-Q2-2025-Highlight-App.jsx
// Single-file React app demonstrating: click [3] in the right pane -> highlight "Gain on sale of non-current assets, etc" in the PDF (left pane)
// Instructions (top of file):
// 1) Place your PDF named `Maersk Q2 2025 Interim Report.pdf` into the `public/` folder of a Create React App project.
// 2) Install dependencies: `npm install react-pdf pdfjs-dist`
// 3) This file can be used as `App.jsx` (or `App.js`) in src/ of CRA. Then `npm start`.
// Notes: We hardcode the page number and highlight bounding box (relative coordinates) for the target text. If you want to highlight another text, update `HIGHLIGHT_SPEC`.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";

// pdfjs worker - ensure correct path for pdfjs-dist
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

// --- Configuration ---
// Name the PDF exactly as placed into public/
const PDF_URL = "/Maersk Q2 2025 Interim Report.pdf";

// Highlight specification for reference [3]
// page: 1-based page index where the "Gain on sale of non-current assets, etc" appears in the PDF
// bbox: relative coordinates [x%, y%, width%, height%] relative to the rendered page container
// These were estimated from the original PDF layout; you can tweak them to perfectly match.
const HIGHLIGHT_SPEC = {
  page: 15,
  // x, y, w, h in percentages of page width/height
  bbox: { x: 12.5, y: 72.2, w: 55.0, h: 3.2 },
};

export default function App() {
  const [numPages, setNumPages] = useState(null);
  const [scale, setScale] = useState(1.0);
  const [highlightActive, setHighlightActive] = useState(false);
  const pageRefs = useRef({}); // refs for each page container

  // When user clicks the inline reference [3] we
  // 1) activate highlight state
  // 2) scroll the corresponding page into view
  // 3) slightly pulse the highlight
  const handleReferenceClick = (refId) => {
    if (refId === 3) {
      setHighlightActive(false); // reset
      setTimeout(() => setHighlightActive(true), 50);
      // scroll the page into view
      const targetPage = HIGHLIGHT_SPEC.page;
      const ref = pageRefs.current[targetPage];
      if (ref && ref.scrollIntoView) {
        ref.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  // Render loading message
  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  // Convenience: list of page numbers to render
  const pages = useMemo(() => {
    if (!numPages) return [];
    return Array.from({ length: numPages }, (_, i) => i + 1);
  }, [numPages]);

  // small handlers to zoom in/out
  const zoomIn = () => setScale((s) => Math.min(2.5, s + 0.25));
  const zoomOut = () => setScale((s) => Math.max(0.5, s - 0.25));

  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      <div className="w-1/2 p-4 border-r border-gray-200 overflow-auto" style={{ height: "100vh" }}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-lg font-semibold">PDF Viewer — Maersk Q2 2025 Interim Report</div>
          <div className="flex items-center gap-2">
            <button onClick={zoomOut} className="px-3 py-1 rounded bg-white shadow-sm">-</button>
            <div className="px-2">{(scale * 100).toFixed(0)}%</div>
            <button onClick={zoomIn} className="px-3 py-1 rounded bg-white shadow-sm">+</button>
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow-sm">
          <Document
            file={PDF_URL}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<div className="p-8">Loading PDF…</div>}
            error={<div className="p-8 text-red-600">Failed to load PDF. Make sure the file is in public/</div>}
          >
            {pages.length === 0 && (
              <div className="p-8 text-gray-500">PDF loaded — determining pages…</div>
            )}

            {pages.map((pageNo) => (
              <div
                key={pageNo}
                ref={(el) => (pageRefs.current[pageNo] = el)}
                className="relative mb-6 flex justify-center"
              >
                <div className="shadow-md" style={{ background: "#f7fafc" }}>
                  <Page
                    pageNumber={pageNo}
                    width={800 * scale}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                    loading={<div style={{ width: 800 * scale, height: 200 }}>Rendering page {pageNo}…</div>}
                  />

                  {/* If this page matches the highlight page, render the highlight overlay */}
                  {pageNo === HIGHLIGHT_SPEC.page && (
                    <HighlightOverlay
                      bbox={HIGHLIGHT_SPEC.bbox}
                      active={highlightActive}
                    />
                  )}
                </div>
              </div>
            ))}

          </Document>
        </div>
      </div>

      <div className="w-1/2 p-6 overflow-auto" style={{ height: "100vh" }}>
        <div className="mb-4">
          <h2 className="text-xl font-bold mb-2">Analysis</h2>
          <p className="leading-relaxed text-gray-700">
            No extraordinary or one-off items affecting EBITDA were reported in Maersk’s Q2 2025 results. The report explicitly notes
            that EBITDA improvements stemmed from operational performance—including volume growth, cost control, and margin improvement
            across Ocean, Logistics & Services, and Terminals segments <button onClick={() => handleReferenceClick(1)} className="text-blue-600 underline">[1]</button><button onClick={() => handleReferenceClick(2)} className="text-blue-600 underline">[2]</button>.
          </p>

          <p className="mt-3 text-gray-700 leading-relaxed">
            Gains or losses from asset sales, which could qualify as extraordinary items, are shown separately under EBIT and not included in EBITDA. The gain on sale of non-current assets was USD 25 m in Q2 2025, significantly lower than USD 208 m in Q2 2024, but these affect EBIT, not EBITDA <button onClick={() => handleReferenceClick(3)} className="text-blue-600 underline font-semibold">[3]</button>.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">Findings</h3>
          <ol className="list-decimal ml-6 text-gray-700 leading-relaxed">
            <li>Page 3 — Highlights Q2 2025: EBITDA increase attributed to operational improvements; no mention of extraordinary or one-off items. <button onClick={() => handleReferenceClick(1)} className="text-blue-600 underline">[1]</button></li>
            <li>Page 5 — Review Q2 2025: EBITDA rise driven by higher revenue and cost control; no extraordinary gains included. <button onClick={() => handleReferenceClick(2)} className="text-blue-600 underline">[2]</button></li>
            <li>Page 15 — Condensed Income Statement: Gain on sale of non-current assets USD 25 m (vs USD 208 m prior year) reported separately below EBITDA; therefore, not part of EBITDA. <button onClick={() => handleReferenceClick(3)} className="text-blue-600 underline">[3]</button></li>
          </ol>
        </div>

        <div className="mt-6 text-sm text-gray-500">
          <strong>Tip:</strong> Click any bracketed reference (e.g. <span className="text-blue-600 underline">[3]</span>) to jump to the relevant page and highlight the matching line in the PDF.
        </div>
      </div>
    </div>
  );
}

// --- Helper component: HighlightOverlay ---
// Renders a yellow translucent box positioned over the PDF page according to relative bbox percentages
function HighlightOverlay({ bbox, active }) {
  // The outer container uses relative positioning; the overlay is absolute and sized by percentages.
  // For small pulse animation when activated, we use CSS animation.
  const style = {
    position: "absolute",
    left: `${bbox.x}%`,
    top: `${bbox.y}%`,
    width: `${bbox.w}%`,
    height: `${bbox.h}%`,
    background: "rgba(255, 239, 130, 0.8)",
    border: "2px solid rgba(255, 210, 0, 0.9)",
    boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
    pointerEvents: "none",
    transition: "transform 280ms ease, box-shadow 280ms ease, opacity 280ms ease",
    transformOrigin: "center",
    opacity: active ? 1 : 0,
    transform: active ? "scale(1.02)" : "scale(0.98)",
    zIndex: 20,
  };

  return (
    <div style={style} aria-hidden>
      {/* extra visual cue */}
      <div style={{ position: "absolute", inset: 0 }} />
    </div>
  );
}
