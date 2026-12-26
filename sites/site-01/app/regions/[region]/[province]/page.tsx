import Link from "next/link";
import {
  getTaxonomy,
  getRegionBySlug,
  getProvinceByRegion,
  getProvincesByRegion,
  itemUrl,
} from "@/lib/data";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getTaxonomy().regions.flatMap((region) =>
    getProvincesByRegion(region.name).map((province) => ({
      region: region.slug,
      province: province.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string; province: string }>;
}): Promise<Metadata> {
  const { region: regionSlug, province: provinceSlug } = await params;
  const region = getRegionBySlug(regionSlug);
  if (!region) return {};
  const province = getProvinceByRegion(region.name, provinceSlug);
  if (!province) return {};

  return {
    title: `Universities in ${province.name}, ${region.name}`,
    description: `Browse ${province.count} university records in ${province.name}, ${region.name}, with links to official institution websites.`,
    alternates: { canonical: `/regions/${region.slug}/${province.slug}` },
  };
}

export default async function ProvincePage({
  params,
}: {
  params: Promise<{ region: string; province: string }>;
}) {
  const { region: regionSlug, province: provinceSlug } = await params;
  const region = getRegionBySlug(regionSlug);
  if (!region) notFound();
  const province = getProvinceByRegion(region.name, provinceSlug);
  if (!province) notFound();
  const otherProvinces = getProvincesByRegion(region.name).filter(
    (entry) => entry.slug !== province.slug,
  );

  return (
    <>
      <p className="meta">
        <Link href="/">Home</Link> ·{" "}
        <Link href={`/regions/${region.slug}`}>{region.name}</Link>
      </p>
      <h1>Universities in {province.name}, {region.name}</h1>
      <p>
        This group lists {province.count} public university records in{" "}
        {province.name}, {region.name}. Each entry links to the official source
        website; confirm admissions, programs, tuition, and contact details on
        the institution’s official page.
      </p>
      <p className="meta">{province.count} entries</p>
      <ul className="entry-list">
        {province.items.map((item) => (
          <li key={item.slug}>
            <Link href={itemUrl(item)}>
              <h2>{item.title}</h2>
            </Link>
            <p>{item.summary}</p>
            <p className="meta">{item.domain || item.sourceUrl}</p>
          </li>
        ))}
      </ul>

      {otherProvinces.length > 0 && (
        <section className="body-section">
          <h2>Other provinces in {region.name}</h2>
          <div className="grid">
            {otherProvinces.map((entry) => (
              <Link
                key={entry.slug}
                href={`/regions/${region.slug}/${entry.slug}`}
                className="card"
              >
                <h2>{entry.name}</h2>
                <p>{entry.count} universities</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
