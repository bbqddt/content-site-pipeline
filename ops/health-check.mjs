#!/usr/bin/env node
// 公网健康检查：只记录可访问性和字节数，不抓取广告/统计报表。
// 产出 ops/input/site-health.json；全部 200 时 status=ok，否则 degraded。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "input");
const outFile = path.join(outDir, "site-health.json");

const project = "https://bbqddt.github.io/content-site-pipeline";
const root = "https://bbqddt.github.io";
const sitemapLocal = path.join(__dirname, "..", "sites", "site-01", "out", "sitemap.xml");
const sitemapChunks = fs.existsSync(sitemapLocal)
  ? [...fs.readFileSync(sitemapLocal, "utf8").matchAll(/<loc>([^<]+\.xml)<\/loc>/g)].map((m) => m[1])
  : [];
const checks = [
  { name: "home", url: `${project}/` },
  { name: "about", url: `${project}/about` },
  { name: "privacy", url: `${project}/privacy` },
  { name: "contact", url: `${project}/contact` },
  { name: "guide", url: `${project}/guides` },
  { name: "verify-guide", url: `${project}/guides/verify-website` },
  { name: "search", url: `${project}/search` },
  { name: "region", url: `${project}/regions/united-states` },
  { name: "province", url: `${project}/regions/united-states/arizona` },
  { name: "sitemap", url: `${project}/sitemap.xml` },
  ...sitemapChunks.map((url, index) => ({ name: `sitemap-chunk-${index + 1}`, url })),
  { name: "gsc-verify", url: `${project}/google9f93936dfc837bbf.html` },
  { name: "project-robots", url: `${project}/robots.txt` },
  { name: "project-ads-txt", url: `${project}/ads.txt` },
  { name: "root-ads-txt", url: `${root}/ads.txt` },
  { name: "root-robots", url: `${root}/robots.txt` },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const results = [];
for (const check of checks) {
  const started = Date.now();
  let lastError = null;
  let res = null;
  let body = "";

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      res = await fetch(check.url, { cache: "no-store", redirect: "follow" });
      body = await res.text();
      if (res.status === 200) break;
      lastError = `HTTP ${res.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (attempt < 3) await sleep(2000);
  }

  const ok = res?.status === 200;
  results.push({
    ...check,
    status: res?.status ?? null,
    bytes: body.length,
    ms: Date.now() - started,
    attempts: 3,
    ok,
    ...(ok ? {} : { error: lastError }),
  });
}

const ok = results.every((r) => r.ok);
const report = {
  checkedAt: new Date().toISOString(),
  status: ok ? "ok" : "degraded",
  okCount: results.filter((r) => r.ok).length,
  total: results.length,
  results,
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(report, null, 2));
console.log(`[health] ${report.status} ${report.okCount}/${report.total}`);
for (const r of results) {
  console.log(`  ${r.name}: ${r.status ?? "ERR"} ${r.bytes}B ${r.ms}ms`);
}
process.exit(ok ? 0 : 1);
