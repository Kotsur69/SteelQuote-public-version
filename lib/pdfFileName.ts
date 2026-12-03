// File name of a downloaded offer PDF. A saved offer is named after the number the PDF prints
// and the client quotes (offerNumberLabel: "offer_107.1" -> "offer_107_1.pdf"), never after
// display_name: that is the row id ("offer_108" for version 1 of offer 107) or the seller's
// internal offer name, which must not reach the client either.
//
// The server knows the number (app/api/generate-pdf), so it sends the name in
// Content-Disposition and the browser (lib/serverPdf.ts) uses it.

/** "offer_107.1" -> "offer_107_1.pdf"; every character outside [A-Za-z0-9_-] becomes "_". */
export function offerPdfFileName(numberLabel: string): string {
  return `${numberLabel.replace(/[^\w-]+/g, '_')}.pdf`;
}

// Only names this app produces: a safe base name ending in .pdf, no paths.
const SAFE_PDF_NAME = /^[\w-]+\.pdf$/;

/** The quoted filename of a Content-Disposition header, or null if absent or not a safe name. */
export function fileNameFromDisposition(header: string | null): string | null {
  const match = header ? /filename="([^"]+)"/.exec(header) : null;
  return match && SAFE_PDF_NAME.test(match[1]) ? match[1] : null;
}
