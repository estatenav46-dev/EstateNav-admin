'use client';

import { useEffect, useRef, useState } from 'react';

// A loader for every save in the admin. Saves (server actions such as publish, toggles, edits and
// deletes, and the admin's own POST/PUT/PATCH/DELETE API calls) run in the background; without
// feedback the page looked frozen. This watches same-origin requests that change data and shows:
//   • a moving bar at the top as soon as one starts;
//   • after a moment, a centred "Saving changes…" card over the page, which also stops a second
//     click from sending the same change twice;
//   • a "still working" line if it runs past 8 seconds.
// The bulk Excel imports have their own step-by-step progress, so their requests are left out.

const QUIET_PATHS = ['/api/properties/import', '/api/developers/import'];
const SHOW_CARD_AFTER_MS = 350;
const SLOW_AFTER_MS = 8000;

type Listener = (busy: number) => void;
const listeners = new Set<Listener>();
let inFlight = 0;
let patched = false;

function emit() {
  listeners.forEach((l) => l(inFlight));
}

function isSave(input: RequestInfo | URL, init?: RequestInit): boolean {
  const req = input instanceof Request ? input : null;
  const method = (init?.method ?? req?.method ?? 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return false;
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  let url: URL;
  try {
    url = new URL(raw, window.location.href);
  } catch {
    return false;
  }
  if (url.origin !== window.location.origin) return false; // e.g. image uploads straight to Cloudinary
  return !QUIET_PATHS.some((p) => url.pathname.startsWith(p));
}

function patchFetch() {
  if (patched || typeof window === 'undefined') return;
  patched = true;
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    if (!isSave(input, init)) return original(input, init);
    inFlight += 1;
    emit();
    try {
      return await original(input, init);
    } finally {
      inFlight = Math.max(0, inFlight - 1);
      emit();
    }
  };
}

export function SaveActivity() {
  const [busy, setBusy] = useState(0);
  const [card, setCard] = useState(false);
  const [slow, setSlow] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    patchFetch();
    listeners.add(setBusy);
    return () => {
      listeners.delete(setBusy);
    };
  }, []);

  useEffect(() => {
    const el = bar.current;
    if (busy > 0) {
      if (el) {
        el.style.transition = 'none';
        el.style.opacity = '1';
        el.style.transform = 'scaleX(0.05)';
        void el.offsetWidth;
        el.style.transition = 'transform 8s cubic-bezier(0.08, 0.82, 0.17, 1)';
        el.style.transform = 'scaleX(0.9)';
      }
      const cardTimer = setTimeout(() => setCard(true), SHOW_CARD_AFTER_MS);
      const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
      return () => {
        clearTimeout(cardTimer);
        clearTimeout(slowTimer);
      };
    }
    setCard(false);
    setSlow(false);
    if (el) {
      el.style.transition = 'transform 200ms ease-out, opacity 300ms ease 180ms';
      el.style.transform = 'scaleX(1)';
      el.style.opacity = '0';
    }
    return undefined;
  }, [busy > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div ref={bar} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[130] h-[3px] origin-left bg-accent shadow-[0_0_10px_rgb(var(--accent)/0.6)]" style={{ opacity: 0, transform: 'scaleX(0)' }} />
      {card && busy > 0 && (
        <div className="fixed inset-0 z-[125] flex items-center justify-center bg-black/25 backdrop-blur-[1.5px]" role="alertdialog" aria-modal="true" aria-live="assertive" aria-label="Saving changes">
          <div className="flex w-[min(92vw,22rem)] items-start gap-3.5 rounded-xl border border-line bg-surface p-5 shadow-2xl">
            <span className="mt-0.5 h-6 w-6 shrink-0 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">Saving changes…</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {slow ? 'Still working: the website is refreshing too. Please keep this tab open.' : 'Updating the database and the website. This takes a few seconds.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
