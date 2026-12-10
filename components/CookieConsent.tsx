"use client";

import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import {
  OPEN_SETTINGS_EVENT,
  type Consent,
  loadMetaPixel,
  marketingAllowed,
  parseConsent,
  readConsentRaw,
  revokeMetaPixel,
  saveConsent,
  subscribeConsent,
} from "@/lib/consent";
import { watchWhatsAppClicks } from "@/lib/analytics";

// Server render and first client render: nothing (avoids hydration mismatch).
const SERVER = "__server__";
// Unticked by default: pre-ticked boxes are not valid consent.
const NONE: Consent = { analytics: false, marketing: false };

/**
 * Cookie consent, styled as an SAP system message (Fiori message box).
 * Accept and Reject carry equal weight; Settings offers per-category choice.
 */
export function CookieConsent() {
  const raw = useSyncExternalStore(subscribeConsent, readConsentRaw, () => SERVER);
  const ready = raw !== SERVER;
  const consent = ready ? parseConsent(raw) : null;

  const [forced, setForced] = useState(false);
  const [view, setView] = useState<"message" | "settings">("message");
  const [draft, setDraft] = useState<Consent>(NONE);
  const titleId = useId();

  // Footer "Cookie settings" link reopens the panel.
  useEffect(() => {
    const open = () => {
      const current = parseConsent(readConsentRaw());
      setDraft(current ?? NONE);
      setView("settings");
      setForced(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  // WhatsApp clicks count as Meta "Contact" (only sent if the Pixel is loaded).
  useEffect(() => watchWhatsAppClicks(), []);

  // Meta Pixel follows the stored choice (or the regional default).
  const marketing = ready ? marketingAllowed(consent) : false;
  useEffect(() => {
    if (!ready) return;
    if (marketing) loadMetaPixel();
    else revokeMetaPixel();
  }, [ready, marketing]);

  if (!ready || (consent && !forced)) return null;

  const choose = (c: Consent) => {
    saveConsent(c);
    setForced(false);
    setView("message");
  };

  const isSettings = view === "settings";

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[60] mx-auto max-w-md overflow-hidden rounded-xl border border-white/10 bg-[#0B1F44]/95 text-white shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-md sm:inset-x-auto sm:left-6 sm:bottom-6 sm:w-[26rem]"
    >
      {/* Title bar, like an SAP message dialog */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#00B4FF]/15 to-[#7B3DFF]/15 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="flex size-5 items-center justify-center rounded-full bg-[#00B4FF] text-[11px] font-bold text-[#0B1F44]"
          >
            i
          </span>
          <h2 id={titleId} className="text-sm font-semibold">
            {isSettings ? "Cookie settings" : "Information"}
          </h2>
        </div>
        <span className="font-mono text-[10px] tracking-wide text-[#C8B8FF]">
          {isSettings ? "Transaction /n42X_COOKIES" : "Message no. 42X 001"}
        </span>
      </div>

      <div className="px-4 pt-3.5 pb-4">
        {!isSettings ? (
          <p className="text-[13px] leading-relaxed text-neutral-200">
            Cookies help us see which courses and guides people find useful.
            You choose whether we use analytics and advertising cookies.{" "}
            <Link href="/privacy" className="text-[#00E5FF] underline underline-offset-2 hover:text-white">
              Privacy policy
            </Link>
          </p>
        ) : (
          <fieldset className="space-y-2.5">
            <legend className="mb-2 text-[13px] text-neutral-300">
              Choose which cookies we may use. You can change this any time
              from the footer.
            </legend>
            <SapCheckbox
              label="Necessary"
              hint="Keeps the site working. Always on."
              checked
              disabled
            />
            <SapCheckbox
              label="Analytics"
              hint="Google Analytics: which pages are visited and how."
              checked={draft.analytics}
              onChange={(v) => setDraft((d) => ({ ...d, analytics: v }))}
            />
            <SapCheckbox
              label="Marketing"
              hint="Meta Pixel and Google ads measurement."
              checked={draft.marketing}
              onChange={(v) => setDraft((d) => ({ ...d, marketing: v }))}
            />
          </fieldset>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          {!isSettings ? (
            <>
              <SapButton onClick={() => choose({ analytics: true, marketing: true })}>
                Accept all
              </SapButton>
              <SapButton onClick={() => choose({ analytics: false, marketing: false })}>
                Reject
              </SapButton>
              <button
                type="button"
                onClick={() => {
                  setDraft(consent ?? NONE);
                  setView("settings");
                }}
                className="col-span-2 rounded-md px-3 py-1.5 text-xs font-medium text-[#C8B8FF] underline-offset-2 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
              >
                Settings
              </button>
            </>
          ) : (
            <>
              <SapButton onClick={() => choose(draft)}>Save selection</SapButton>
              <SapButton onClick={() => choose({ analytics: true, marketing: true })}>
                Accept all
              </SapButton>
              <SapButton
                className="col-span-2"
                onClick={() => choose({ analytics: false, marketing: false })}
              >
                Reject all
              </SapButton>
            </>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center gap-2 border-t border-white/10 bg-black/30 px-4 py-1.5 font-mono text-[10px] text-neutral-400">
        <span aria-hidden className="size-1.5 rounded-full bg-[#00E5FF]" />
        {isSettings ? "Select categories and save" : "Choose an option to continue"}
      </div>
    </section>
  );
}

function SapButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border border-white/20 bg-white px-3 py-2 text-[13px] font-semibold text-[#0B1F44] transition-colors hover:bg-[#00E5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F44] ${className}`}
    >
      {children}
    </button>
  );
}

function SapCheckbox({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <label
      className={`flex items-start gap-3 rounded-md border border-white/10 bg-white/5 px-3 py-2 ${disabled ? "opacity-70" : "cursor-pointer hover:border-[#00B4FF]/60"}`}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span
        aria-hidden
        className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-[#00B4FF] bg-transparent text-[10px] font-bold text-[#0B1F44] peer-checked:bg-[#00B4FF] peer-focus-visible:ring-2 peer-focus-visible:ring-[#00E5FF]"
      >
        {checked ? "✓" : ""}
      </span>
      <span>
        <span className="block text-[13px] font-semibold">{label}</span>
        <span className="block text-[11px] text-neutral-400">{hint}</span>
      </span>
    </label>
  );
}
