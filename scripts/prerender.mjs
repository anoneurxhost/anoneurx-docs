/**
 * Renders every page in public/sitemap.xml to static HTML, so GitHub Pages answers each address
 * with 200 and search engines see the full page. To add a page, add its route and its sitemap entry.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { preview } from "vite";
import { chromium } from "playwright";

const dist = resolve(import.meta.dirname, "../dist");
const paths = [...readFileSync(resolve(dist, "sitemap.xml"), "utf-8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

// The empty page shell handles every address that has no file of its own.
copyFileSync(resolve(dist, "index.html"), resolve(dist, "404.html"));

const server = await preview({ preview: { port: 4180 } });
const origin = server.resolvedUrls.local[0].replace(/\/$/, "");
const browser = await chromium.launch();
const pages = new Map();
const failed = [];

const render = async (path) => {
  const page = await browser.newPage();
  try {
    // Keeps the cookie pop-up out of the static HTML (see CookieConsent.tsx).
    await page.addInitScript(() => { window.__PRERENDER__ = true; });
    await page.goto(origin + path, { waitUntil: "load", timeout: 30_000 });
    await page.waitForSelector('link[rel="canonical"]', { state: "attached", timeout: 15_000 });
    await page.waitForSelector("h1", { state: "attached", timeout: 15_000 });
    await page.waitForTimeout(1500); // let the entrance animations finish
    const landed = new URL(page.url()).pathname;
    if (landed !== path) throw new Error(`redirected to ${landed}`);
    pages.set(path, await page.content());
  } catch (err) {
    failed.push(`${path}: ${err.message.split("\n")[0]}`);
  } finally {
    await page.close();
  }
};

const queue = [...paths];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) await render(queue.shift());
}));
await browser.close();
await server.close();

if (failed.length) {
  console.error(`Could not render:\n  ${failed.join("\n  ")}`);
  process.exit(1);
}

for (const [path, html] of pages) {
  // "/about" is served from about.html, "/about/" from about/index.html.
  const files = path === "/" ? ["index.html"] : [`${path.slice(1)}.html`, `${path.slice(1)}/index.html`];
  for (const file of files) {
    mkdirSync(dirname(resolve(dist, file)), { recursive: true });
    writeFileSync(resolve(dist, file), html);
  }
}
console.log(`Rendered ${pages.size} pages.`);
process.exit(0);
