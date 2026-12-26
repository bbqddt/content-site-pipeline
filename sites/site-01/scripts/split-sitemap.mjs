// 静态导出后把单个大 sitemap 拆成索引 + 分块，降低单文件上游超时风险。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "out");
const sitemapFile = path.join(outDir, "sitemap.xml");
const CHUNK_SIZE = 500;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

if (!fs.existsSync(sitemapFile)) {
  console.log("[sitemap] out/sitemap.xml 不存在，跳过拆分");
  process.exit(0);
}

const xml = fs.readFileSync(sitemapFile, "utf8");
const entries = [];
const entryRe = /<loc>([\s\S]*?)<\/loc>(?:\s*<lastmod>([\s\S]*?)<\/lastmod>)?/g;
let match;
while ((match = entryRe.exec(xml)) !== null) {
  entries.push({
    loc: match[1].trim(),
    lastmod: (match[2] ?? "").trim(),
  });
}

if (entries.length === 0) {
  console.error("[sitemap] 未从 out/sitemap.xml 解析到 URL");
  process.exit(1);
}

const base = entries[0].loc.replace(/\/[^/]*$/, "");
const chunks = [];
for (let start = 0; start < entries.length; start += CHUNK_SIZE) {
  chunks.push(entries.slice(start, start + CHUNK_SIZE));
}

for (const oldFile of fs.readdirSync(outDir)) {
  if (/^sitemap-\d+\.xml$/.test(oldFile)) fs.rmSync(path.join(outDir, oldFile));
}

const chunksWritten = chunks.map((chunk, index) => {
  const fileName = `sitemap-${index + 1}.xml`;
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...chunk.flatMap((entry) => [
      "<url>",
      `<loc>${escapeXml(entry.loc)}</loc>`,
      ...(entry.lastmod ? [`<lastmod>${escapeXml(entry.lastmod)}</lastmod>`] : []),
      "</url>",
    ]),
    "</urlset>",
  ].join("\n");
  fs.writeFileSync(path.join(outDir, fileName), `${body}\n`, "utf8");
  return { fileName, loc: `${base}/${fileName}`, count: chunk.length };
});

const indexLastmod = new Date().toISOString();
const indexBody = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...chunksWritten.flatMap((chunk) => [
    "<sitemap>",
    `<loc>${escapeXml(chunk.loc)}</loc>`,
    `<lastmod>${escapeXml(indexLastmod)}</lastmod>`,
    "</sitemap>",
  ]),
  "</sitemapindex>",
].join("\n");
fs.writeFileSync(sitemapFile, `${indexBody}\n`, "utf8");

console.log(
  `[sitemap] 拆分完成：${entries.length} 个 URL，${chunksWritten.length} 个分块`,
);
