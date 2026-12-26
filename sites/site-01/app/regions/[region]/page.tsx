import Link from "next/link";
import { getTaxonomy, getRegionBySlug, getItemsByRegion, itemUrl } from "@/lib/data";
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

  return (
    <>
      <h1>{region.name}</h1>
      <p>
        Browse {items.length} public university records in {region.name}. Each
        entry links to the official institution website; confirm admissions,
        programs, and contact details directly on the official site.
      </p>
      <p className="meta">{items.length} entries</p>
      <ul className="entry-list">
        {items.map((item) => (
          <li key={item.slug}>
            <Link href={itemUrl(item)}>
              <h2>{item.title}</h2>
            </Link>
            <p>{item.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
