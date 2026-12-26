import Link from "next/link";
import {
  getItems,
  getItem,
  getCategory,
  getTaxonomy,
  getProvinceName,
  getItemsByRegion,
  slugifyProvince,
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
  const provinceName = getProvinceName(item);
  const provinceSlug = provinceName ? slugifyProvince(provinceName) : "";
  const sameProvince = getItems().filter(
    (entry) =>
      entry.region === item.region &&
      slugifyProvince(getProvinceName(entry)) === provinceSlug &&
      entry.slug !== item.slug,
  );
  const otherRegionEntries = getItems().filter(
    (entry) =>
      entry.region === item.region &&
      slugifyProvince(getProvinceName(entry)) !== provinceSlug &&
      entry.slug !== item.slug,
  );
  const related = [...sameProvince, ...otherRegionEntries].slice(0, 6);
  const sameRegionCount = getItemsByRegion(item.region).length - 1;

  const institutionUrl = `${base}${itemUrl(item)}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: item.title,
    url: institutionUrl,
    address: {
      "@type": "PostalAddress",
      addressCountry: item.region,
      ...(provinceName ? { addressRegion: provinceName } : {}),
    },
    sameAs: item.sourceUrl,
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: category?.name ?? item.category, item: `${base}/${item.category}` },
      { "@type": "ListItem", position: 3, name: region?.name ?? item.region, item: region ? `${base}/regions/${region.slug}` : institutionUrl },
      { "@type": "ListItem", position: 4, name: item.title, item: institutionUrl },
    ],
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Where is ${item.title} listed?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${item.title} is listed in ${provinceName ? `${provinceName}, ` : ""}${item.region}.`,
        },
      },
      {
        "@type": "Question",
        name: `What website does this entry list for ${item.title}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `The public source record links to ${item.sourceUrl}.`,
        },
      },
      {
        "@type": "Question",
        name: `Does this directory verify admissions, tuition, or program details for ${item.title}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. This page preserves the source link and public directory record; check the official website for current admissions, programs, tuition, deadlines, and contact details.",
        },
      },
    ],
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />
      <p className="meta">
        <Link href="/">Home</Link> ·{" "}
        <Link href={`/${item.category}`}>{category?.name ?? item.category}</Link>
        {region && (
          <>
            {" · "}
            <Link href={`/regions/${region.slug}`}>{region.name}</Link>
          </>
        )}
        {provinceName && region && (
          <>
            {" · "}
            <Link href={`/regions/${region.slug}/${provinceSlug}`}>
              {provinceName}
            </Link>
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

      <section className="body-section">
        <h2>Record details</h2>
        <dl>
          <dt>Source record date</dt>
          <dd>{item.updatedAt}</dd>
          <dt>Official domain</dt>
          <dd>{item.domain || "Not included in the public record"}</dd>
          <dt>Directory grouping</dt>
          <dd>{category?.name ?? item.category} · {item.region}</dd>
          <dt>Related directory entries</dt>
          <dd>
            {sameRegionCount} other entries in {item.region}
            {provinceName ? `, with ${sameProvince.length} more in ${provinceName}` : ""}.
          </dd>
        </dl>
      </section>

      <section className="body-section">
        <h2>About this entry</h2>
        <p>
          {item.title} appears in this public directory under {item.region}
          {provinceName ? `, ${provinceName}` : ""}. The record keeps the
          institution’s official source link and domain; this page does not
          replace the university’s own website for admissions, deadlines,
          programs, tuition, or contact questions. When comparing institutions,
          confirm the official name, location, and domain before relying on the
          directory record.
        </p>
      </section>

      <section className="body-section">
        <h2>Questions about this university</h2>
        <dl>
          <dt>Where is {item.title} listed?</dt>
          <dd>{item.title} is listed in {provinceName ? `${provinceName}, ` : ""}{item.region}.</dd>
          <dt>What website does this entry list?</dt>
          <dd>
            The public source record links to{" "}
            <a href={item.sourceUrl} rel="nofollow noopener noreferrer">
              {item.sourceUrl}
            </a>
            .
          </dd>
          <dt>Does this page verify admissions, tuition, or programs?</dt>
          <dd>
            No. Check the official website for current admissions, programs,
            tuition, deadlines, and contact details.
          </dd>
        </dl>
      </section>

      <section className="body-section">
        <h2>Before contacting this institution</h2>
        <p>
          Use the{" "}
          <Link href="/guides/verify-website">
            official website verification checklist
          </Link>{" "}
          to confirm the institution name, location, domain, and contact page
          before requesting admissions or program information.
        </p>
      </section>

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
          <h2>
            Other universities in {provinceName ? `${provinceName}, ` : ""}{item.region}
          </h2>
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
