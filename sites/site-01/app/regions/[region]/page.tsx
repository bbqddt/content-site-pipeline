import Link from "next/link";
import {
  getTaxonomy,
  getRegionBySlug,
  getItemsByRegion,
  getProvincesByRegion,
  getProvinceName,
  itemUrl,
} from "@/lib/data";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getTaxonomy().regions.map((r) => ({ region: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const { region: slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) return {};
  const count = getItemsByRegion(region.name).length;
  return {
    title: `Universities in ${region.name}`,
    description: `Browse ${count} university entries in ${region.name}, with links to official institution websites.`,
    alternates: { canonical: `/regions/${region.slug}` },
  };
}

export default async function RegionPage({ params }: { params: Promise<{ region: string }> }) {
  const { region: slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) notFound();

  const items = getItemsByRegion(region.name);
  const provinces = getProvincesByRegion(region.name);
  const ungrouped = items.filter((item) => !getProvinceName(item));
  const largestProvince = [...provinces].sort((a, b) => b.count - a.count)[0];

  return (
    <>
      <h1>{region.name}</h1>
      <p>
        Browse {items.length} public university records in {region.name}. Each
        entry links to the official institution website; confirm admissions,
        programs, tuition, and contact details directly on the official site.
      </p>
      <p className="meta">
        {items.length} entries
        {provinces.length > 0 ? ` · ${provinces.length} states or provinces` : ""}
      </p>

      <section className="body-section">
        <h2>Directory coverage</h2>
        <p>
          This {region.name} reference aggregates public institution records
          with their official source links and listed domains.
          {largestProvince
            ? ` The largest listed group is ${largestProvince.name} with ${largestProvince.count} entries.`
            : ""}
          {ungrouped.length > 0
            ? ` ${ungrouped.length} entries do not include a state or province in the source record.`
            : " Every listed record includes a state or province where one is available in the source."}
          Use an institution’s official website to confirm current admissions,
          programs, tuition, and contact details.
        </p>
      </section>

      {provinces.length > 0 && (
        <>
          <h2>By state or province</h2>
          <div className="grid">
            {provinces.map((province) => (
              <Link
                key={province.slug}
                href={`/regions/${region.slug}/${province.slug}`}
                className="card"
              >
                <h2>{province.name}</h2>
                <p>{province.count} universities</p>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 style={{ marginTop: 32 }}>All entries</h2>
      <ul className="entry-list">
        {items.map((item) => (
          <li key={item.slug}>
            <Link href={itemUrl(item)}>
              <h2>{item.title}</h2>
            </Link>
            <p>{item.summary}</p>
            {getProvinceName(item) && (
              <p className="meta">{getProvinceName(item)}, {region.name}</p>
            )}
          </li>
        ))}
      </ul>

      {ungrouped.length > 0 && (
        <p className="meta">
          {ungrouped.length} entries do not include a state or province in the
          public source record.
        </p>
      )}
    </>
  );
}
