// HTML -> PDF entry point. Rendering runs in a local headless Chromium (PDF_CHROME_PATH), loaded
// lazily so routes that never print do not pull puppeteer in.

export async function renderPdf(html: string): Promise<Buffer> {
  const { renderWithLocalChromium } = await import('./localRenderer');
  return renderWithLocalChromium(html);
}
