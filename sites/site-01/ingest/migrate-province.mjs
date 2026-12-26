// 确定性迁移：从既有 Location/Domain 小节回填 province、domain 字段。
// 不抓取外部网页，不补排名、年份、人数等未核实信息。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.join(__dirname, "..");
const dataDir = path.join(siteDir, "public", "data");

const items = JSON.parse(
  fs.readFileSync(path.join(dataDir, "items.json"), "utf8"),
);

for (const item of items) {
  const location =
    item.sections.find((section) => section.heading === "Location")?.body || "";
  const provinceMatch = location.match(/Province\/State: ([^.]+)\./);
  const domainSection = item.sections.find((section) => section.heading === "Domain");
  const domain = (domainSection?.body || "").split("·")[0]?.trim();

  item.province = provinceMatch?.[1]?.trim() || item.province || undefined;
  item.domain = domain || item.domain || undefined;
}

fs.writeFileSync(
  path.join(dataDir, "items.json"),
  JSON.stringify(items, null, 2),
);

const withProvince = items.filter((item) => item.province).length;
const withDomain = items.filter((item) => item.domain).length;
console.log(`[migrate-province] total=${items.length} province=${withProvince} domain=${withDomain}`);
