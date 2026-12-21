import { useLocation, matchPath } from "react-router-dom";
import SEO from "./SEO";

/**
 * Site-wide SEO injector. Mounted once in PublicLayout, it looks up the current
 * pathname in the map below and injects a unique <SEO /> with title,
 * description, canonical, OG, Twitter and JSON-LD for that route.
 *
 * Pages that already render their own <SEO /> component simply override this
 * via react-helmet-async's dedupe on <title> / <meta name|property>.
 */

type Entry = {
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
  jsonLd?: object | object[];
  /** Overrides the canonical/og:url path (used by /share/* aliases). */
  canonicalPath?: string;
  noindex?: boolean;
};

// Exact-path map. For dynamic routes we fall back to pattern matching below.
const map: Record<string, Entry> = {
  "/docs": { title: "Documentation Hub — Guides, API Reference & Deployment", description: "Documentation hub for Anoneurx — guides, API reference and deployment instructions, plus per-product docs for Black Wall OS and ATLAS." },
  "/docs/getting-started": { title: "Getting Started — Anoneurx Documentation", description: "Install the Anoneurx toolchain, clone your first project and run it locally in under ten minutes." },
  "/docs/api-reference": { title: "API Reference — Anoneurx Documentation", description: "Endpoints, request and response shapes, authentication and rate limits for the public Anoneurx APIs." },
  "/docs/deployment": { title: "Deployment Guide — Anoneurx Documentation", description: "Build, configure and ship Anoneurx services to production, including environment and rollout guidance." },
  "/docs/contributions": { title: "Contribution Guide — Anoneurx Documentation", description: "How to report issues, propose changes and land a first contribution across Anoneurx repositories." },
  "/docs/atlas": { title: "ATLAS Documentation", description: "ATLAS compiler and GPU renderer documentation — toolchain setup, language reference and backend notes." },
  "/auth": { title: "Sign in — Anoneurx", description: "Sign in to Anoneurx." },
  "/login": { title: "Log in — Anoneurx", description: "Log in to Anoneurx." },
  "/signup": { title: "Create your Anoneurx account", description: "Create a free Anoneurx account." },
};

// Pattern-based fallbacks for dynamic routes
const patterns: { pattern: string; build: (params: Record<string, string | undefined>) => Entry }[] = [
  { pattern: "/docs/project/:projectId", build: (p) => ({ title: `Docs — ${p.projectId}`, description: `Documentation for the ${p.projectId} project.` }) },
];

const NOINDEX_PREFIXES = ["/auth", "/login", "/signup", "/dashboard", "/blacklink/auth", "/blacklink/dashboard", "/share/"];
const isNoindexPath = (p: string) => NOINDEX_PREFIXES.some((x) => p === x || p.startsWith(x));

const RouteSEO = () => {
  const { pathname } = useLocation();
  const noindex = isNoindexPath(pathname);

  const exact = map[pathname];
  if (exact) {
    return <SEO title={exact.title} description={exact.description} path={pathname} image={exact.image} type={exact.type} jsonLd={exact.jsonLd} noindex={noindex || exact.noindex} />;
  }

  for (const p of patterns) {
    const match = matchPath(p.pattern, pathname);
    if (match) {
      const entry = p.build(match.params as Record<string, string | undefined>);
      return <SEO title={entry.title} description={entry.description} path={entry.canonicalPath ?? pathname} image={entry.image} type={entry.type} jsonLd={entry.jsonLd} noindex={noindex || entry.noindex} />;

    }
  }

  // Fallback — still unique per pathname
  return <SEO title={undefined} description={undefined} path={pathname} noindex={noindex} />;
};

export default RouteSEO;