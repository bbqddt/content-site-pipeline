// 抓取开放数据 → 归一化 → 写回 public/data/items.json，并据数据重建 taxonomy 的类目与地区。
// 用法：node ingest/build-items.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchCountry, normalize, slugify } from "./universities.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.join(__dirname, "..");
const dataDir = path.join(siteDir, "public", "data");
const config = JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8"));

const today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  } catch {
    return fallback;
  }
}

async function main() {
  const existingTaxonomy = readJson("taxonomy.json", {
    site: { name: "Site 01", tagline: "Free public reference", baseUrl: "https://example.com" },
    categories: [],
    regions: [],
  });

  const items = [];
  const seen = new Set();
  const failures = [];

  for (const country of config.countries) {
    try {
      const raw = await fetchCountry(country);
      const capped = raw.slice(0, config.perCountryCap);
      for (const r of capped) {
        const item = normalize(r, country, today, config.sourceName, config.sourceApi, config.category);
        if (seen.has(item.slug)) continue;
        seen.add(item.slug);
        items.push(item);
      }
      console.log(`[ingest] ${country}: ${capped.length} entries`);
    } catch (e) {
      failures.push({ country, error: String(e) });
      console.error(`[ingest] ${country} failed: ${e.message}`);
    }
    await sleep(300);
  }

  // 由数据重建类目 / 地区
  const categoryNames = [...new Set(items.map((i) => i.category))];
  const regionNames = [...new Set(items.map((i) => i.region))];
  const taxonomy = {
    site: existingTaxonomy.site,
    categories: categoryNames.map((c) => ({
      slug: c,
      name: c.replace(/^./, (ch) => ch.toUpperCase()),
      description: `Public reference entries in the ${c} category.`,
    })),
    regions: regionNames.map((r) => ({ slug: slugify(r), name: r })),
  };

  fs.writeFileSync(path.join(dataDir, "items.json"), JSON.stringify(items, null, 2));
  fs.writeFileSync(path.join(dataDir, "taxonomy.json"), JSON.stringify(taxonomy, null, 2));

  console.log(`[ingest] total items: ${items.length}, categories: ${categoryNames.length}, regions: ${regionNames.length}`);
  if (failures.length) console.error("[ingest] failures:", failures);
}

main();
