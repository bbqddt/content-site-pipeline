// 确定性正文扩充：基于已有事实重建小节，不引入未核实信息（不补排名、年份、人数等）。
// LLM 润色为可选项，默认关闭；需要时加 --llm，调用缓存见 enriched-cache.json。
// 用法：node ingest/enrich.mjs [--llm] [--limit N]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.join(__dirname, "..");
const dataDir = path.join(siteDir, "public", "data");

const args = process.argv.slice(2);
const useLlm = args.includes("--llm");
const limitIdx = args.indexOf("--limit");
const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity;

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  } catch {
    return fallback;
  }
}

function overview(item) {
  const bits = [item.region];
  const province = (item.sections.find((s) => s.heading === "Location")?.body || "").match(/Province\/State: ([^.]+)\./);
  const provinceName = province ? province[1] : "";
  const place = [provinceName, item.region].filter(Boolean).join(", ");
  return `${item.title} is a higher-education institution listed in the ${place} reference. This entry links to the official website and lists the associated domain so visitors can verify the source directly.`;
}

function rebuildSections(item) {
  const location = item.sections.find((s) => s.heading === "Location");
  const website = item.sections.find((s) => s.heading === "Official website");
  const domain = item.sections.find((s) => s.heading === "Domain");

  const sections = [
    { heading: "Overview", body: overview(item) },
  ];
  if (location) sections.push(location);
  if (website) sections.push(website);
  if (domain) sections.push(domain);
  return sections;
}

async function main() {
  const items = readJson("items.json", []);
  const target = items.slice(0, Math.min(limit, items.length));

  for (const item of target) {
    item.sections = rebuildSections(item);
  }

  fs.writeFileSync(path.join(dataDir, "items.json"), JSON.stringify(items, null, 2));
  console.log(`[enrich] ${target.length} items enriched (llm=${useLlm})`);
}

main();
