/**
 * Where every Anoneurx page lives.
 *
 * Pages link to each other with app paths ("/blackwall/features", "/privacy"), whichever site
 * they are on. This file turns an app path into a real address, and back:
 *
 *   /opensource/projects  -> https://opensource.anoneurx.com/projects
 *   /blackwall/features   -> https://blackwall.anoneurx.com/features
 *   /faculty              -> https://university.anoneurx.com/faculty
 *   /docs/deployment      -> https://docs.anoneurx.com/deployment
 *   /support              -> https://support.anoneurx.com/
 *   /reportbug/blackwall  -> https://feedback.anoneurx.com/blackwall
 *   /internships          -> https://careers.anoneurx.com/internships
 *   /checkout             -> https://magic.anoneurx.com/
 *   /privacy              -> https://anoneurx.com/en-us/privacy
 *
 * The same file is used in the website and in every anoneurx-<site> repo. Only CURRENT_SITE differs.
 */
export type SiteId =
  | "main" | "opensource" | "university" | "blackwall" | "docs" | "support" | "feedback"
  | "benchmark" | "careers" | "lab" | "research" | "blogs" | "magic" | "aegis" | "astra";

export const CURRENT_SITE = "docs" as SiteId;

export const ORIGINS: Record<SiteId, string> = {
  main: "https://anoneurx.com",
  opensource: "https://opensource.anoneurx.com",
  university: "https://university.anoneurx.com",
  blackwall: "https://blackwall.anoneurx.com",
  docs: "https://docs.anoneurx.com",
  support: "https://support.anoneurx.com",
  feedback: "https://feedback.anoneurx.com",
  benchmark: "https://benchmark.anoneurx.com",
  careers: "https://careers.anoneurx.com",
  lab: "https://lab.anoneurx.com",
  research: "https://research.anoneurx.com",
  blogs: "https://blogs.anoneurx.com",
  magic: "https://magic.anoneurx.com",
  aegis: "https://aegis.anoneurx.com",
  astra: "https://astra.anoneurx.com",
};

/** App path of each site's front page. */
const BASE: Record<Exclude<SiteId, "main">, string> = {
  opensource: "/opensource",
  university: "/university",
  blackwall: "/blackwall",
  docs: "/docs",
  support: "/support",
  feedback: "/reportbug",
  benchmark: "/benchmark",
  careers: "/careers",
  lab: "/lab",
  research: "/research",
  blogs: "/blogs",
  magic: "/checkout",
  aegis: "/aegis",
  astra: "/astra",
};

/** This site's own address, used for its images and canonical URLs. */
export const SITE = ORIGINS[CURRENT_SITE];

/** The main website keeps every page under this prefix. */
export const LOCALE_PREFIX = "/en-us";

/** Dashboards and the participant portal (repo: anoneurx-dashboard). */
export const DASHBOARDS_URL = "https://dashboards.anoneurx.com";

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/** Every site has these; they lead to auth.anoneurx.com and come back to the same site. */
const SHARED = ["/auth", "/login", "/signup"];
/** Other sections of a site. They keep their own name there: careers.anoneurx.com/internships. */
const SECTIONS: Partial<Record<SiteId, string[]>> = {
  university: ["/courses", "/faculty", "/intern"],
  careers: [
    "/internships", "/internship-apply", "/hackathon", "/collaboration", "/opportunities",
    "/other-opportunities", "/partnership-inquiry", "/investment-opportunities",
  ],
  research: ["/read", "/view-in-journal", "/strategic-kpis", "/share", "/read-paper"],
  blogs: ["/blog"],
};
/** App paths whose address doesn't follow the rules above. */
const SPECIAL: { app: string; site: SiteId; url: string }[] = [
  { app: "/docs/blackwall", site: "blackwall", url: "/docs" },
  { app: "/careers/hackathon", site: "careers", url: "/hackathon/events" },
  { app: "/careers/hackathon/apply", site: "careers", url: "/hackathon/apply" },
];
/** These look like they belong to a section but stay on the website. */
const MAIN_ONLY = ["/intern/verify"];

const trim = (path: string) => path.replace(/\/+$/, "") || "/";

const inSection = (site: SiteId, path: string) => (SECTIONS[site] ?? []).some((s) => under(path, s));

/** The site an app path belongs to. */
export const siteOf = (appPath: string): SiteId => {
  const path = trim(appPath);
  if (SHARED.includes(path)) return CURRENT_SITE;
  if (MAIN_ONLY.includes(path)) return "main";
  const special = SPECIAL.find((s) => s.app === path);
  if (special) return special.site;
  const sites = Object.keys(BASE) as (keyof typeof BASE)[];
  return sites.find((site) => under(path, BASE[site]) || inSection(site, path)) ?? "main";
};

/** App path -> path in the address bar of the site it belongs to. */
export const toUrlPath = (appPath: string): string => {
  const path = trim(appPath);
  const site = siteOf(path);
  if (site === "main") return path === "/" ? `${LOCALE_PREFIX}/` : `${LOCALE_PREFIX}${path}`;
  if (SHARED.includes(path)) return path;
  const special = SPECIAL.find((s) => s.app === path);
  if (special) return special.url;
  return under(path, BASE[site]) ? path.slice(BASE[site].length) || "/" : path;
};

/** Path in this site's address bar -> app path. */
export const toAppPath = (urlPath: string): string => {
  const path = trim(urlPath);
  const site = CURRENT_SITE;
  if (site === "main") return under(path, LOCALE_PREFIX) ? path.slice(LOCALE_PREFIX.length) || "/" : path;
  if (SHARED.includes(path)) return path;
  const special = SPECIAL.find((s) => s.site === site && s.url === path);
  if (special) return special.app;
  if (inSection(site, path)) return path;
  return path === "/" ? BASE[site] : `${BASE[site]}${path}`;
};

/** Full public address of an app path, e.g. for canonical URLs. */
export const canonicalUrl = (appPath: string): string => {
  const path = appPath.startsWith("/") ? appPath : `/${appPath}`;
  return `${ORIGINS[siteOf(path)]}${toUrlPath(path)}`;
};

/** True when an app path is a page of this site. */
export const isLocal = (appPath: string): boolean => siteOf(appPath) === CURRENT_SITE;

/** What to put in an <a href>: a plain path on this site, a full address for the others. */
export const siteHref = (appPath: string): string => (isLocal(appPath) ? toUrlPath(appPath) : canonicalUrl(appPath));

/** App path of this site's front page. */
export const HOME_PATH = toAppPath("/");
