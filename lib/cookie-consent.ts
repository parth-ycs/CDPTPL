export const CONSENT_STORAGE_KEY = "chemdist-cookie-consent";
export const CONSENT_COOKIE_NAME = "cd_consent";
export const CONSENT_EVENT = "chemdist-cookie-consent";

export type CookieCategory =
  | "necessary"
  | "preferences"
  | "statistics"
  | "marketing";

export type CookieConsentState = {
  necessary: true;
  preferences: boolean;
  statistics: boolean;
  marketing: boolean;
  decidedAt: string;
};

export const COOKIE_CATEGORIES: Array<{
  id: CookieCategory;
  label: string;
  locked: boolean;
  description: string;
}> = [
  {
    id: "necessary",
    label: "Necessary",
    locked: true,
    description:
      "Required for security, page function, and remembering this cookie choice. These cannot be switched off.",
  },
  {
    id: "preferences",
    label: "Preferences",
    locked: false,
    description:
      "Remember choices such as language or previously viewed content so the site feels consistent on return visits.",
  },
  {
    id: "statistics",
    label: "Statistics",
    locked: false,
    description:
      "Help us understand how the site is used so we can improve it. This includes privacy-friendly analytics.",
  },
  {
    id: "marketing",
    label: "Marketing",
    locked: false,
    description:
      "Used only if we run campaigns or measure relevant communications. Chemdist does not run third-party ads today.",
  },
];

export function emptyConsent(): CookieConsentState {
  return {
    necessary: true,
    preferences: false,
    statistics: false,
    marketing: false,
    decidedAt: "",
  };
}

export function acceptAllConsent(): CookieConsentState {
  return {
    necessary: true,
    preferences: true,
    statistics: true,
    marketing: true,
    decidedAt: new Date().toISOString(),
  };
}

export function rejectAllConsent(): CookieConsentState {
  return {
    necessary: true,
    preferences: false,
    statistics: false,
    marketing: false,
    decidedAt: new Date().toISOString(),
  };
}

export function parseConsent(raw: string | null | undefined): CookieConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (parsed.necessary !== true || !parsed.decidedAt) return null;
    return {
      necessary: true,
      preferences: Boolean(parsed.preferences),
      statistics: Boolean(parsed.statistics),
      marketing: Boolean(parsed.marketing),
      decidedAt: parsed.decidedAt,
    };
  } catch {
    return null;
  }
}

export function readConsent(): CookieConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const fromStorage = parseConsent(localStorage.getItem(CONSENT_STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // Private mode can block localStorage.
  }
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${CONSENT_COOKIE_NAME}=([^;]*)`),
  );
  return parseConsent(match ? decodeURIComponent(match[1]) : null);
}

export function writeConsent(state: CookieConsentState) {
  const payload = JSON.stringify(state);
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, payload);
  } catch {
    // Ignore quota / private-mode failures; cookie still stores the choice.
  }
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(payload)}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
}
