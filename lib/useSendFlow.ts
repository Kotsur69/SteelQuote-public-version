'use client';

import { useEffect, useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';

/**
 * PDF button rule of the "Send to client" mode (migration 038): with the mode OFF every offer
 * keeps its PDF button (today's app); with it ON only a sent offer does - the PDF of an unsent
 * one exists only through Send. The server enforces the same in /api/generate-pdf.
 */
export function pdfButtonVisible(sendFlowEnabled: boolean, status: string): boolean {
  return !sendFlowEnabled || status === 'sent';
}

/**
 * True when the app runs inside a frame (e.g. an embedded preview pane). Browsers refuse to
 * open a mailto: link that navigates a frame, so the draft link must open via a new tab there.
 * Browser-only: call it in event handlers or in UI shown after a click, never during SSR.
 */
export function isEmbeddedFrame(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    // A cross-origin parent can make window.top inaccessible - that is a frame too.
    return true;
  }
}

/**
 * Copies text from a click handler. The Clipboard API is refused inside a frame without the
 * clipboard-write permission (an embedded preview), so it falls back to a selected textarea +
 * execCommand('copy'), which still works there during a user gesture. Returns false only when
 * both are refused; the caller then shows the text for a manual Ctrl+C.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.warn('Clipboard API refused, trying the execCommand fallback:', error);
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand('copy');
  } catch (error) {
    console.error('execCommand copy failed:', error);
    return false;
  } finally {
    area.remove();
  }
}

export interface SendFlowMode {
  enabled: boolean;
  /** False until this page's own /api/settings answered (or failed): Send waits for it. */
  known: boolean;
}

/**
 * Current "Send to client" mode for the offer lists. Fetches /api/settings itself rather than
 * calling refreshSettings(): that would overwrite the shared context with current-quarter PGL
 * and could race the Calculator's quarter-targeted refresh. Until the fetch answers the value
 * loaded with the tab is used; if it fails, that value stays and the mode counts as known, so
 * a failed request can never lock the Send button.
 */
export function useSendFlowEnabled(): SendFlowMode {
  const { settings } = useCurrency();
  const [fresh, setFresh] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/settings', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: { settings?: { sendFlowEnabled?: unknown } }) => {
        setFresh(data.settings?.sendFlowEnabled === true);
      })
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name === 'AbortError') return;
        console.error('Error fetching the send-to-client mode:', error);
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return { enabled: fresh ?? settings.sendFlowEnabled, known: fresh !== null || failed };
}
