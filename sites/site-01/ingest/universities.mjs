// 高校开放数据适配器：把原始 API 记录归一化为站点 items 结构。
// 数据源：http://universities.hipolabs.com/ （开放数据，无鉴权）

const API = "http://universities.hipolabs.com/search?country=";

export function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function fetchCountry(country) {
  const url = API + encodeURIComponent(country);
  const res = await fetch(url, { timeout: 15000 });
  if (!res.ok) throw new Error(`fetch ${country} failed: ${res.status}`);
  return res.json();
}

export function normalize(raw, country, today, sourceName, sourceApi, category) {
  const code = (raw.alpha_two_code || "xx").toLowerCase();
  const slug = `${slugify(raw.name)}-${code}`;
  const province = raw["state-province"] || "";
  const webPages = Array.isArray(raw.web_pages) ? raw.web_pages.filter(Boolean) : [];
  const domains = Array.isArray(raw.domains) ? raw.domains.filter(Boolean) : [];

  const locationBits = [province, country].filter(Boolean);
  const summary = `${raw.name} is a higher-education institution based in ${locationBits.join(", ")}.`;

  const sections = [
    {
      heading: "Location",
      body: `Country: ${country}.${province ? ` Province/State: ${province}.` : ""} Country code: ${raw.alpha_two_code || "n/a"}.`,
    },
  ];
  if (webPages.length) {
    sections.push({ heading: "Official website", body: webPages.join(" · ") });
  }
  if (domains.length) {
    sections.push({ heading: "Domain", body: domains.join(" · ") });
  }

  return {
    slug,
    category,
    region: country,
    province: province || undefined,
    domain: domains[0] || undefined,
    title: raw.name,
    summary,
    sourceName,
    sourceUrl: webPages[0] || sourceApi,
    updatedAt: today,
    tags: [country],
    sections,
  };
}
