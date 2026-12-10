import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

const COOKIE_CONSENT_STORAGE_KEY = 'ka_cookie_consent_v1';

type ConsentChoice = 'accepted' | 'essential';

interface StoredConsent {
  choice: ConsentChoice;
  updatedAt: string;
}

/**
 * Lightweight, SSR-safe Cookie & Privacy Notice banner styled in The Botanical Ledger palette.
 * Keeps strictly functional storage transparent without colliding with mobile or desktop floating bars.
 */
export const CookieConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!raw) {
        setVisible(true);
      }
    } catch {
      // Storage blocked (e.g. strict private mode); keep banner visible until dismissed for session
      setVisible(true);
    }
  }, []);

  const handleConsent = (choice: ConsentChoice) => {
    try {
      const payload: StoredConsent = {
        choice,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write failure and dismiss for current view
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie and privacy notice"
      className="fixed bottom-20 left-3 right-3 md:bottom-6 md:left-6 md:right-auto md:max-w-md z-40 rounded-2xl bg-[#071B14]/95 backdrop-blur-md text-[#F1EBDD] border border-[#B49A64]/45 shadow-2xl p-4 sm:p-5 v8-panel-reveal"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#183529] border border-[#B49A64]/40 flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4 text-[#B49A64]" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-serif text-sm font-bold text-[#F1EBDD] leading-snug">
              Cookie &amp; Privacy Notice
            </h2>
            <button
              type="button"
              onClick={() => handleConsent('essential')}
              aria-label="Dismiss cookie notice with essential storage only"
              className="p-1 rounded-lg text-[#AAB4A0] hover:text-[#F1EBDD] hover:bg-[#183529] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#D8D0BE] leading-relaxed">
            We use strictly necessary functional storage to keep statutory calculators and consultations reliable. Zero third-party advertising or tracking cookies are used.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleConsent('accepted')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#B49A64] hover:bg-[#C5AB74] text-[#071B14] text-xs font-bold transition-colors btn-tactile"
            >
              Accept Cookies
            </button>
            <button
              type="button"
              onClick={() => handleConsent('essential')}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#183529] hover:bg-[#0B241C] text-[#F1EBDD] text-xs font-semibold border border-[#B49A64]/35 transition-colors btn-tactile"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default CookieConsentBanner;
