/**
 * Section registry used to build SEO titles.
 *
 * A section is the top-level product or area a page lives under. Titles follow a
 * section-first convention:
 *
 *   /opensource            ->  ANONEURX | OPEN SOURCE      (section landing page)
 *   /opensource/lynx       ->  OPEN SOURCE | LYNX          (page inside a section)
 *   /blackwall/server      ->  BLACK WALL | Server
 *
 * Longer prefixes are matched first, so `/opensource/lynx` wins over `/opensource`.
 */
export type SeoSection = {
  /** URL prefix that identifies the section. */
  prefix: string;
  /** Human label used as the title prefix, without the `|` separator. */
  label: string;
  /** Alternate spellings stripped from page titles to avoid `OPEN SOURCE | Open Source`. */
  words: string[];
};

export const SEO_SECTIONS: SeoSection[] = [
  { prefix: "/docs", label: "Documentation", words: ["Documentation", "Docs"] },
];

/** Finds the section a pathname belongs to, or null for top-level pages. */
export function findSeoSection(pathname: string): SeoSection | null {
  if (!pathname || pathname === "/") return null;
  return (
    SEO_SECTIONS.find(
      (s) => pathname === s.prefix || pathname.startsWith(`${s.prefix}/`)
    ) ?? null
  );
}

/** True when the pathname is the section's own landing page. */
export function isSectionRoot(pathname: string, section: SeoSection): boolean {
  return pathname === section.prefix || pathname === `${section.prefix}/`;
}
