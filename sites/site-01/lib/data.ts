import fs from "node:fs";
import path from "node:path";

export interface Section {
  heading: string;
  body: string;
}

export interface Item {
  slug: string;
  category: string;
  region: string;
  province?: string;
  domain?: string;
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  updatedAt: string;
  tags: string[];
  sections: Section[];
}

export interface ProvinceGroup {
  slug: string;
  name: string;
  count: number;
  items: Item[];
}

export interface Category {
  slug: string;
  name: string;
  description: string;
}

export interface Taxonomy {
  site: { name: string; tagline: string; baseUrl: string };
  categories: Category[];
  regions: { slug: string; name: string }[];
}

const dataDir = path.join(process.cwd(), "public", "data");

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8")) as T;
}

export function getTaxonomy(): Taxonomy {
  return readJson<Taxonomy>("taxonomy.json");
}

export function getItems(): Item[] {
  return readJson<Item[]>("items.json");
}

export function getCategory(slug: string): Category | undefined {
  return getTaxonomy().categories.find((c) => c.slug === slug);
}

export function getItemsByCategory(category: string): Item[] {
  return getItems().filter((i) => i.category === category);
}

export function getItemsByRegion(region: string): Item[] {
  return getItems().filter((i) => i.region === region);
}

export function getRegionBySlug(slug: string) {
  return getTaxonomy().regions.find((r) => r.slug === slug);
}

export function getItem(slug: string): Item | undefined {
  return getItems().find((i) => i.slug === slug);
}

export function itemUrl(item: Item): string {
  return `/${item.category}/${item.slug}`;
}

export function slugifyProvince(value: string): string {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getProvinceName(item: Item): string {
  if (item.province) return item.province;
  const location = item.sections.find((s) => s.heading === "Location")?.body || "";
  const match = location.match(/Province\/State: ([^.]+)\./);
  return match?.[1]?.trim() || "";
}

export function getProvincesByRegion(region: string): ProvinceGroup[] {
  const items = getItemsByRegion(region);
  const groups = new Map<string, ProvinceGroup>();

  for (const item of items) {
    const name = getProvinceName(item);
    if (!name) continue;
    const slug = slugifyProvince(name);
    const group = groups.get(slug) ?? { slug, name, count: 0, items: [] };
    group.items.push(item);
    group.count += 1;
    groups.set(slug, group);
  }

  return [...groups.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "en"),
  );
}

export function getProvinceByRegion(region: string, slug: string): ProvinceGroup | undefined {
  return getProvincesByRegion(region).find((p) => p.slug === slug);
}
