import Link from "next/link";
import {
  getItems,
  getItem,
  getCategory,
  getTaxonomy,
  itemUrl,
} from "@/lib/data";
import AdSlot from "@/components/AdSlot";
import { getAdConfig } from "@/lib/ad-config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getItems().map((i) => ({ category: i.category, slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: itemUrl(item) },
  };
}

export default async function EntryPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: catSlug, slug } = await params;
  const item = getItem(slug);
  if (!item || item.category !== catSlug) notFound();

  const { site, categories, regions } = getTaxonomy();
  const category = categories.find((c) => c.slug === item.category);
  const region = regions.find((r) => r.name === item.region);
  const base = site.baseUrl.replace(/\/$/, "");
  const ad = getAdConfig();
  const related = getItems()
    .filter((entry) => entry.region === item.region && entry.slug !== item.slug)
    .slice(0, 6);

  const ld = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: item.title,
    url: `${base}${itemUrl(item)}`,
    address: { "@type": "PostalAddress", addressCountry: item.region },
    sameAs: item.sourceUrl,
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <p className="meta">
        <Link href={`/${item.category}`}>{category?.name ?? item.category}</Link>
        {region && (
          <>
            {" · "}
            <Link href={`/regions/${region.slug}`}>{region.name}</Link>
          </>
        )}
      </p>
      <h1>{item.title}</h1>
      <p>{item.summary}</p>

      {item.sections.map((s) => (
        <section key={s.heading} className="body-section">
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
        </section>
      ))}

      <AdSlot adClient={ad.adClient} adSlot={ad.adSlot} />

      <p className="meta">
        Source:{" "}
        <a href={item.sourceUrl} rel="nofollow noopener noreferrer">
          {item.sourceName}
        </a>{" "}
        · Updated {item.updatedAt}
      </p>

      {related.length > 0 && (
        <section className="body-section">
          <h2>Other universities in {item.region}</h2>
          <ul className="entry-list">
            {related.map((entry) => (
              <li key={entry.slug}>
                <Link href={itemUrl(entry)}>{entry.title}</Link>
                <p className="meta">{entry.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
