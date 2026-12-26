// 向 IndexNow（Bing/Yandex 等）提交站点 URL。
// 优先读取线上 sitemap；key 文件已放在根域和项目站 public 目录。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.resolve(__dirname, "../sites/site-01");
const KEY = "b5b7c9d79f02cbc56d4dc12d03dea062";
const HOST = "bbqddt.github.io";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/content-site-pipeline/sitemap.xml`;

async function readSitemap() {
  const local = path.join(SITE_DIR, "out/sitemap.xml");
  let xml = "";
  if (fs.existsSync(local)) {
    xml = fs.readFileSync(local, "utf8");
  } else {
    const res = await fetch(SITEMAP_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`sitemap HTTP ${res.status}`);
    xml = await res.text();
  }
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const sitemapUrls = await readSitemap();
const urls = [`https://${HOST}/`, ...sitemapUrls];
const body = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const text = await res.text();
console.log(`[indexnow] submitted ${urls.length} URLs, HTTP ${res.status}`);
if (text) console.log(text.slice(0, 300));
process.exit(res.status >= 200 && res.status < 300 ? 0 : 1);
