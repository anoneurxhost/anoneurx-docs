/** The visitor's cookie choices, kept in a first-party `_consent` cookie for 12 months. */
export type OptionalCookies = "analytics" | "performance" | "advertising";
export type CookieChoices = Record<OptionalCookies, boolean>;

const NAME = "_consent";
const MAX_AGE = 60 * 60 * 24 * 365;
const KEYS: OptionalCookies[] = ["analytics", "performance", "advertising"];

export const NO_OPTIONAL: CookieChoices = { analytics: false, performance: false, advertising: false };

/** The saved choices, or null if the visitor hasn't chosen yet. */
export const readConsent = (): CookieChoices | null => {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${NAME}=`))?.slice(NAME.length + 1);
  if (raw === undefined) return null;
  const allowed = raw.split(".");
  return { analytics: allowed.includes("analytics"), performance: allowed.includes("performance"), advertising: allowed.includes("advertising") };
};

export const saveConsent = (choices: CookieChoices) => {
  const value = ["necessary", ...KEYS.filter((k) => choices[k])].join(".");
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${NAME}=${value}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure}`;
};

/** Optional cookies and trackers must check this first. No choice means no. */
export const hasConsent = (kind: OptionalCookies): boolean => readConsent()?.[kind] ?? false;

const OPEN_EVENT = "anx:cookie-settings";
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));
export const onOpenCookieSettings = (fn: () => void) => {
  window.addEventListener(OPEN_EVENT, fn);
  return () => window.removeEventListener(OPEN_EVENT, fn);
};
