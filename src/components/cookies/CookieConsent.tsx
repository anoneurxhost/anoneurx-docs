import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown } from "lucide-react";
import {
  NO_OPTIONAL, onOpenCookieSettings, readConsent, saveConsent, type CookieChoices, type OptionalCookies,
} from "@/lib/cookieConsent";
import CookieDog from "./CookieDog";

declare global {
  interface Window {
    /** Set by scripts/prerender.mjs so the pop-up is not baked into the static HTML. */
    __PRERENDER__?: boolean;
  }
}

const ROWS: { id: "necessary" | OptionalCookies; title: string; text: string }[] = [
  {
    id: "necessary",
    title: "Necessary cookies (Always enabled)",
    text: "Required cookies are key to the operation of our site. They keep you signed in, protect your account and remember the choices you make here. They cannot be turned off.",
  },
  {
    id: "analytics",
    title: "Analytics cookies",
    text: "Help us understand how visitors use our website so we can improve it. They stay off unless you allow them.",
  },
  {
    id: "performance",
    title: "Performance/functionality cookies",
    text: "Help us find slow or broken pages and provide extra features. They stay off unless you allow them.",
  },
  {
    id: "advertising",
    title: "Advertisement cookies",
    text: "Used to show relevant ads. We don't show ads today. If that changes, these stay off unless you allow them.",
  },
];

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

const CookieConsent = () => {
  const { pathname } = useLocation();
  const [needsChoice, setNeedsChoice] = useState(() => !window.__PRERENDER__ && readConsent() === null);
  const [reopened, setReopened] = useState(false);
  const [choices, setChoices] = useState<CookieChoices>(() => readConsent() ?? NO_OPTIONAL);
  const [expanded, setExpanded] = useState<string | null>("necessary");

  useEffect(
    () =>
      onOpenCookieSettings(() => {
        setChoices(readConsent() ?? NO_OPTIONAL);
        setReopened(true);
      }),
    [],
  );

  // Don't cover the policies: people need to read them before choosing.
  const isLegal = /^\/(privacy|terms|cookies)(\/|$)/.test(pathname);
  const open = reopened || (needsChoice && !isLegal);
  const policyPath = /^\/aegis(\/|$)/.test(pathname) ? "/cookies/aegis" : "/cookies";

  const close = () => {
    setReopened(false);
    setNeedsChoice(false);
  };
  const save = (next: CookieChoices) => {
    saveConsent(next);
    setChoices(next);
    close();
  };

  return (
    // Escape closes without saving: nothing optional is allowed, and we ask again next visit.
    <Dialog.Root open={open} onOpenChange={(o) => !o && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/10 backdrop-blur-md" />
        <Dialog.Content
          onInteractOutside={(e) => e.preventDefault()}
          onOpenAutoFocus={(e) => {
            // Focus the dialog itself, not its first control, so nothing looks preselected.
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
          className="fixed left-1/2 top-1/2 z-[101] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[5px] bg-black/20 backdrop-blur-2xl backdrop-brightness-[0.4] px-5 pb-8 pt-10 focus:outline-none sm:px-10"
        >
          <CookieDog className="mx-auto h-auto w-28" />
          <Dialog.Title className="mt-6 text-center text-2xl font-semibold tracking-tight text-white">Cookie Break Time</Dialog.Title>
          <Dialog.Description className="mt-3 text-center text-[13px] leading-[1.7] text-white/80">
            We use cookies to enhance the functionality of our website and, if you allow it, to improve it and personalize
            content, <strong className="font-semibold text-white">always prioritizing your privacy and data security</strong>. You have
            the control to enable or disable optional cookies as you wish. For a deeper dive into our cookie usage, do check
            out our{" "}
            <Link to={policyPath} onClick={() => setReopened(false)} className={`rounded text-blue-400 underline underline-offset-2 hover:text-blue-300 ${focus}`}>
              Cookie Policy
            </Link>
            .
          </Dialog.Description>

          <ul className="mt-5 divide-y divide-white/15 rounded-lg border border-white/15">
            {ROWS.map(({ id, title, text }) => {
              const locked = id === "necessary";
              const checked = id === "necessary" || choices[id];
              const isOpen = expanded === id;
              return (
                <li key={id} className="px-3.5 py-3.5">
                  <div className="flex items-center gap-3">
                    <label className={`relative flex h-4 w-4 shrink-0 ${locked ? "" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        aria-label={title}
                        checked={checked}
                        disabled={locked}
                        onChange={(e) => !locked && setChoices((c) => ({ ...c, [id]: e.target.checked }))}
                        className={`peer h-4 w-4 cursor-[inherit] appearance-none rounded border border-white/50 bg-transparent checked:border-blue-600 checked:bg-blue-600 disabled:border-white/30 disabled:bg-white/15 ${focus}`}
                      />
                      {checked && (
                        <Check strokeWidth={3.5} className="pointer-events-none absolute inset-0 m-auto h-3 w-3 text-white" />
                      )}
                    </label>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`cookie-info-${id}`}
                      onClick={() => setExpanded(isOpen ? null : id)}
                      className={`flex flex-1 items-center justify-between gap-3 rounded text-left text-[13px] font-medium text-white ${focus}`}
                    >
                      {title}
                      <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  <p id={`cookie-info-${id}`} hidden={!isOpen} className="mt-1.5 pl-7 pr-5 text-[11px] leading-[1.6] text-white/65">
                    {text}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => save(choices)} className={`h-11 rounded-md border border-white/20 bg-transparent text-[13px] font-semibold text-white transition-colors hover:bg-white/10 ${focus}`}>
              Save
            </button>
            <button
              type="button"
              onClick={() => save({ analytics: true, performance: true, advertising: true })}
              className={`h-11 rounded-md bg-blue-600 text-[13px] font-semibold text-white transition-colors hover:bg-blue-700 ${focus}`}
            >
              Accept all cookies
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default CookieConsent;
