import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = "https://www.getpurrse.com/";
const read = (path) => readFileSync("dist/" + path, "utf8");
const sitemap = read("sitemap.xml");
assert.ok(read("robots.txt").includes("Sitemap: " + root + "sitemap.xml"));
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const files = readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith("index.html"),
);
assert.deepEqual(
  pages.sort(),
  files.map((f) => root + f.slice(0, -10)).sort(),
  "Sitemap must cover the built pages",
);
const titles = new Set();
const descriptions = new Set();
const home = read("index.html");
for (const url of pages) {
  const path = new URL(url).pathname;
  const html = read(path.slice(1) + "index.html");
  assert.equal(html.match(/<h1\b/g)?.length, 1, url);
  assert.ok(
    html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1] === url,
    url,
  );
  assert.ok(!/<meta[^>]+noindex/i.test(html), url);
  if (path !== "/")
    assert.ok(
      home.includes('href="' + path + '"'),
      "Missing homepage link to " + path,
    );
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(
    /<meta\s+name="description"\s+content="([^"]+)"/,
  )?.[1];
  assert.ok(title && !titles.has(title), url);
  assert.ok(description && !descriptions.has(description), url);
  titles.add(title);
  descriptions.add(description);
  for (const match of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  ))
    JSON.parse(match[1]);
}
console.log("SEO checks passed for " + pages.length + " pages.");
