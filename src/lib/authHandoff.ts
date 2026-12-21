/**
 * Signing in happens at auth.anoneurx.com (repo: anoneurx-auth). This site sends the
 * visitor there with a one-time `state`, and receives the session back in the URL fragment:
 *
 *   #anx=<base64url(JSON { v, token, user, state, exp })>
 *
 * Keep the format in sync with src/lib/handBack.ts in the auth repo.
 */
import { parsePath } from "react-router-dom";
import { HOME_PATH, isLocal, siteHref } from "./site";

export const AUTH_URL = ((import.meta.env.VITE_AUTH_URL as string | undefined) ?? "https://auth.anoneurx.com").replace(/\/+$/, "");

const STATE_KEY = "anx:auth-state";
const MODES = ["login", "signup", "forgot"];

/** The address to sign in at. `returnPath` is an app path of this site, e.g. "/careers/hackathon/apply". */
export const signInUrl = (mode: string | null, returnPath: string | null): string => {
  const wanted = returnPath && /^\/(?![/\\])/.test(returnPath) ? parsePath(returnPath) : {};
  // Only this site can finish the sign-in it started, so never return to another one.
  const { pathname, search = "" } = wanted.pathname && isLocal(wanted.pathname) ? wanted : { pathname: HOME_PATH };
  const state = crypto.randomUUID();
  sessionStorage.setItem(STATE_KEY, state);
  const url = new URL(`${AUTH_URL}/`);
  url.searchParams.set("mode", mode && MODES.includes(mode) ? mode : "login");
  url.searchParams.set("continue", `${window.location.origin}${siteHref(pathname)}${search}`);
  url.searchParams.set("state", state);
  return url.toString();
};

/** Call once, before the app renders: stores a session handed back by the auth site. */
export const receiveSession = () => {
  const match = window.location.hash.match(/^#anx=([A-Za-z0-9_-]+)$/);
  if (!match) return;
  // Remove the token from the address bar and history first, whatever happens next.
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  try {
    const bytes = Uint8Array.from(atob(match[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const s = JSON.parse(new TextDecoder().decode(bytes));
    const expected = sessionStorage.getItem(STATE_KEY);
    sessionStorage.removeItem(STATE_KEY);
    if (s.v !== 1 || !expected || s.state !== expected || !(s.exp > Date.now()) || typeof s.token !== "string" || !s.user) return;
    localStorage.setItem("user", JSON.stringify(s.user));
    localStorage.setItem("authToken", s.token);
  } catch {
    /* not a session we can read: stay signed out */
  }
};
