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
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
  const description = html.match(
    /<meta\s+name="description"\s+content="([^"]+)"/,
  )?.[1];
  assert.ok(title && !titles.has(title), url);
  assert.ok(description && !descriptions.has(description), url);
  assert.match(html, /<html lang="en">/, url);
  assert.doesNotMatch(
    html,
    /en[-_]MY|in Malaysian ringgit|Purrse Malaysia|in RM\b/,
    url,
  );
  for (const [name, expected] of Object.entries({
    url,
    title,
    description,
    image: root + "assets/purrse-share.png",
  })) {
    const meta = html.match(
      new RegExp('<meta\\s+property="og:' + name + '"\\s+content="([^"]+)"'),
    );
    assert.equal(meta?.[1], expected, url + " og:" + name);
  }
  if (html.includes("data-calculator")) {
    assert.match(html, /<option value="USD">/, url);
    assert.match(html, /<bdi data-example=/, url);
    assert.doesNotMatch(
      html,
      /<input[^>]+name=/,
      "Calculator entries must never be included in form URLs",
    );
  }
  titles.add(title);
  descriptions.add(description);
  for (const match of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    const data = JSON.parse(match[1]);
    if (data["@type"] === "MobileApplication") {
      assert.deepEqual(data.inLanguage, ["en", "ms", "zh-Hans"], url);
    } else {
      assert.equal(data.inLanguage, "en", url);
    }
    assert.equal(data.url, url);
    if (data["@type"] === "WebPage") {
      assert.equal(data.name, title.replaceAll("&amp;", "&"), url);
      assert.equal(data.description, description, url);
    }
  }
}
assert.match(home, /155 currencies/);
assert.match(home, /payday/);
assert.match(home, /no-spend day/);
console.log("SEO checks passed for " + pages.length + " pages.");
