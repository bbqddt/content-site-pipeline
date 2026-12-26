// 每日快照：记录页面变更、核心指标、广告收入、当天决策结果。
// 产出是喂给 AI 的事实来源（source of truth），AI 只依据这些记录做判断，不凭感觉。
// 无第三方依赖，Node 直接跑：node snapshot.mjs --site site-01

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const opsDir = __dirname;

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { site: "site-01", date: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--site") out.site = args[++i];
    if (args[i] === "--date") out.date = args[++i];
  }
  if (!out.date) {
    out.date = new Date().toISOString().slice(0, 10);
  }
  return out;
}

function readJsonSafe(p, fallback) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

function main() {
  const { site, date } = parseArgs();
  const sites = readJsonSafe(path.join(opsDir, "sites.json"), {});
  const cfg = sites[site];
  if (!cfg) throw new Error(`unknown site: ${site}`);

  const siteDir = path.resolve(opsDir, cfg.dir);
  const baseUrl = (cfg.baseUrl || "https://example.com").replace(/\/$/, "");
  const dataDir = path.join(siteDir, "public", "data");

  const taxonomy = readJsonSafe(path.join(dataDir, "taxonomy.json"), { categories: [], regions: [] });
  const items = readJsonSafe(path.join(dataDir, "items.json"), []);

  // 1. 页面清单（与 sitemap.xml 同源）
  const slugify = (value) =>
    String(value)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const provinceOf = (item) => {
    if (item.province) return item.province;
    const location = item.sections?.find((s) => s.heading === "Location")?.body || "";
    const match = location.match(/Province\/State: ([^.]+)\./);
    return match?.[1]?.trim() || "";
  };

  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/about`,
    `${baseUrl}/privacy`,
    `${baseUrl}/contact`,
    `${baseUrl}/guides`,
    `${baseUrl}/guides/verify-website`,
    `${baseUrl}/search`,
  ];
  for (const c of taxonomy.categories || []) urls.push(`${baseUrl}/${c.slug}`);
  for (const r of taxonomy.regions || []) {
    urls.push(`${baseUrl}/regions/${r.slug}`);
    const provinceNames = [
      ...new Set(
        items
          .filter((i) => i.region === r.name)
          .map(provinceOf)
          .filter(Boolean),
      ),
    ];
    for (const province of provinceNames) {
      urls.push(`${baseUrl}/regions/${r.slug}/${slugify(province)}`);
    }
  }
  for (const i of items) urls.push(`${baseUrl}/${i.category}/${i.slug}`);
  const urlSet = new Set(urls);

  // 2. 上一次快照，算新增 / 移除
  const latestPath = path.join(opsDir, "snapshots", "latest.json");
  const prev = readJsonSafe(latestPath, null);
  const prevSet = prev ? new Set(prev.urls) : new Set();
  const newUrls = [...urlSet].filter((u) => !prevSet.has(u));
  const removedUrls = [...prevSet].filter((u) => !urlSet.has(u));

  // 3. 核心指标（占位：接 GA / Vercel Analytics 后由采集脚本写入 input/metrics.json）
  const metrics = readJsonSafe(path.join(opsDir, "input", "metrics.json"), null);
  // 4. 广告收入（占位：接 AdSense / Adsterra 报表后写入 input/revenue.json）
  const revenue = readJsonSafe(path.join(opsDir, "input", "revenue.json"), null);
  // 5. 当天决策与结果（决策逐条追加到 decisions.jsonl，每行一个 JSON）
  const decisionsPath = path.join(opsDir, "decisions.jsonl");
  let decisions = [];
  try {
    decisions = fs
      .readFileSync(decisionsPath, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => JSON.parse(l));
  } catch {
    decisions = [];
  }
  const todayDecisions = decisions.filter((d) => d.date === date);

  const snapshot = {
    date,
    site,
    capturedAt: new Date().toISOString(),
    pageCount: urls.length,
    urls: [...urlSet].sort(),
    diff: { new: newUrls, removed: removedUrls },
    metrics: metrics ?? { visitors: null, engagementHours: null, bounceRate: null, pages: {} },
    revenue: revenue ?? { usd: null, source: null },
    decisions: todayDecisions,
  };

  const snapDir = path.join(opsDir, "snapshots");
  fs.mkdirSync(snapDir, { recursive: true });
  fs.writeFileSync(path.join(snapDir, `${date}.json`), JSON.stringify(snapshot, null, 2));
  fs.writeFileSync(latestPath, JSON.stringify(snapshot, null, 2));

  // 历史 CSV：日期,页面数,新增,移除,访客,停留时长(h),广告收入(USD),备注
  const historyPath = path.join(snapDir, "history.csv");
  const header = "date,page_count,new,removed,visitors,engagement_hours,revenue_usd,note";
  const row = [
    date,
    snapshot.pageCount,
    newUrls.length,
    removedUrls.length,
    snapshot.metrics.visitors ?? "",
    snapshot.metrics.engagementHours ?? "",
    snapshot.revenue.usd ?? "",
    "",
  ].join(",");
  if (!fs.existsSync(historyPath)) {
    fs.writeFileSync(historyPath, header + "\n");
  }
  fs.appendFileSync(historyPath, row + "\n");

  console.log(
    `[snapshot] ${site} ${date}: ${snapshot.pageCount} pages, +${newUrls.length} new, -${removedUrls.length} removed, ` +
      `visitors=${snapshot.metrics.visitors ?? "n/a"}, hours=${snapshot.metrics.engagementHours ?? "n/a"}, ` +
      `revenue=$${snapshot.revenue.usd ?? "n/a"}`
  );
}

main();
