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
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  updatedAt: string;
  tags: string[];
  sections: Section[];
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
