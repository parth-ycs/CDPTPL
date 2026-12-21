"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";

import {
  acceptAllConsent,
  readConsent,
  rejectAllConsent,
  writeConsent,
  type CookieConsentState,
} from "@/lib/cookie-consent";

type CookieConsentContextValue = {
  ready: boolean;
  consent: CookieConsentState | null;
  openSettings: () => void;
};

const CookieConsentContext = createContext<CookieConsentContextValue>({
  ready: false,
  consent: null,
  openSettings: () => undefined,
});

export function useCookieConsent() {
  return useContext(CookieConsentContext);
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<CookieConsentState | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = readConsent();
    setConsent(saved);
    setOpen(!saved);
    setReady(true);
  }, []);

  const save = useCallback((next: CookieConsentState) => {
    writeConsent(next);
    setConsent(next);
    setOpen(false);
  }, []);

  const openSettings = useCallback(() => {
    setOpen(true);
  }, []);

  const value = useMemo(
    () => ({ ready, consent, openSettings }),
    [ready, consent, openSettings],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      <CookieBanner open={open} onSave={save} />
    </CookieConsentContext.Provider>
  );
}

export function ConsentedAnalytics() {
  const { ready, consent } = useCookieConsent();
  if (!ready || !consent?.statistics) return null;
  if (process.env.NODE_ENV !== "production") return null;
  return <Analytics />;
}

export function CookieSettingsButton({
  className = "",
}: {
  className?: string;
}) {
  const { openSettings } = useCookieConsent();
  return (
    <button type="button" onClick={openSettings} className={className}>
      Cookie settings
    </button>
  );
}

function CookieBanner({
  open,
  onSave,
}: {
  open: boolean;
  onSave: (next: CookieConsentState) => void;
}) {
  const pathname = usePathname();

  if (!open || pathname.startsWith("/admin")) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[200]"
      data-lenis-prevent
    >
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-consent-title"
        className="pointer-events-auto flex max-h-[min(88dvh,640px)] w-full flex-col overflow-hidden rounded-t-lg bg-white text-[#141414] shadow-[0_30px_70px_rgba(0,0,0,0.3)] lg:max-h-none lg:flex-row lg:items-center lg:gap-8 lg:px-8 lg:py-6"
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 lg:overflow-visible lg:px-0 lg:pt-0">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
            <Image
              src="/images/logo.png"
              alt="Chemdist Group"
              width={160}
              height={50}
              className="h-[42px] w-auto shrink-0 object-contain object-left"
            />
            <div className="min-w-0 flex-1">
              <h2
                id="cookie-consent-title"
                className="text-[15px] font-semibold leading-6"
              >
                This website uses cookies
              </h2>
              <p className="mt-2 text-[15px] leading-6">
                We use cookies to run the site, remember preferences, and measure
                how the site is used. Accept all cookies, or reject optional
                cookies and keep only what is needed for the site to work. Read
                our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-medium text-brand-blue underline-offset-2 hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex w-full shrink-0 flex-col gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:mt-0 lg:w-[286px] lg:px-0 lg:pb-0">
          <button
            type="button"
            onClick={() => onSave(acceptAllConsent())}
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[4px] bg-brand-deep px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#0a2a52] lg:min-h-[58px]"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => onSave(rejectAllConsent())}
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[4px] border-2 border-brand-deep bg-white px-4 text-[15px] font-semibold text-[#141414] transition-colors hover:bg-slate-50 lg:min-h-[58px]"
          >
            Reject all
          </button>
        </div>
      </section>
    </div>
  );
}
