'use client';

// Demo edition only (NEXT_PUBLIC_DEMO_MODE=true). While the session is the read-only guest it
// shows a slim banner on every page and a toast whenever the server refuses a change, so a
// write that a page handles quietly still tells the visitor why nothing was saved. Purely
// cosmetic: the server (middleware.ts + lib/demoGuard.ts) is what enforces read-only.

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { GUEST_READ_ONLY_MESSAGE } from '@/lib/demoGuard';

const DEMO_UI_ENABLED = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
const TOAST_DURATION_MS = 5000;
const GUEST_DENIED_EVENT = 'demo-guest-denied';
const LOGIN_PATH = '/';

async function fetchIsGuest(): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/me');
    if (!res.ok) return false;
    const data: unknown = await res.json();
    return typeof data === 'object' && data !== null && (data as { guest?: unknown }).guest === true;
  } catch {
    // No session or network trouble: no banner. The server still enforces read-only.
    return false;
  }
}

/** Wraps window.fetch to announce guest 403s. Returns the function that restores it. */
function installDeniedListener(): () => void {
  const original = window.fetch;
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const response = await original(...args);
    if (response.status === 403) {
      const body: unknown = await response.clone().json().catch(() => null);
      if (typeof body === 'object' && body !== null && (body as { error?: unknown }).error === GUEST_READ_ONLY_MESSAGE) {
        window.dispatchEvent(new Event(GUEST_DENIED_EVENT));
      }
    }
    return response;
  };
  return () => {
    window.fetch = original;
  };
}

function GuestBannerInner() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [isGuest, setIsGuest] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  // Re-check on navigation: logging in or out changes the session without a full reload.
  useEffect(() => {
    if (pathname === LOGIN_PATH) {
      setIsGuest(false);
      return;
    }
    let active = true;
    void fetchIsGuest().then((guest) => {
      if (active) setIsGuest(guest);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!isGuest) return;
    const restoreFetch = installDeniedListener();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      setToastVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setToastVisible(false), TOAST_DURATION_MS);
    };
    window.addEventListener(GUEST_DENIED_EVENT, show);
    return () => {
      window.removeEventListener(GUEST_DENIED_EVENT, show);
      clearTimeout(timer);
      restoreFetch();
    };
  }, [isGuest]);

  if (!isGuest) return null;

  return (
    <>
      <div
        role="status"
        className="w-full bg-[#e8a020] text-[#0d1220] text-xs font-semibold text-center px-3 py-1.5"
      >
        {t.demo.guestBanner}
      </div>
      {toastVisible && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[200] max-w-[90vw] rounded-md bg-[#1e2333] border border-[#e8a020] text-[#e8ecf5] text-sm px-4 py-3 shadow-xl"
        >
          {t.demo.changesDisabled}
        </div>
      )}
    </>
  );
}

export default function DemoGuestBanner() {
  if (!DEMO_UI_ENABLED) return null;
  return <GuestBannerInner />;
}
