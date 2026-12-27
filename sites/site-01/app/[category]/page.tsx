import Link from "next/link";
import { getTaxonomy, getCategory, getItemsByCategory, itemUrl } from "@/lib/data";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getTaxonomy().categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  const count = getItemsByCategory(slug).length;
  return {
    title: `${category.name} Directory`,
    description: `Browse ${count} ${category.name.toLowerCase()} entries in the United States, Canada, United Kingdom, and Australia, with official website links.`,
    alternates: { canonical: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const { site } = getTaxonomy();
  const base = site.baseUrl.replace(/\/$/, "");
  const items = getItemsByCategory(slug);
  const regionNames = [...new Set(items.map((i) => i.region))];
  const regions = getTaxonomy().regions.filter((r) => regionNames.includes(r.name));
  const categoryUrl = `${base}/${category.slug}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: category.name, item: categoryUrl },
    ],
  };
  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    url: categoryUrl,
    description: category.description,
    numberOfItems: items.length,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collection) }}
      />
      <p className="meta">
        <Link href="/">Home</Link> · {category.name}
      </p>
      <h1>{category.name}</h1>
      <p>{category.description}</p>

      <h2>Browse by region</h2>
      <div className="grid">
        {regions.map((r) => (
          <Link key={r.slug} href={`/regions/${r.slug}`} className="card">
            <h2>{r.name}</h2>
            <p>Entries in {r.name}.</p>
          </Link>
        ))}
      </div>

      <h2 style={{ marginTop: 32 }}>Latest entries</h2>
      <ul className="entry-list">
        {items.slice(0, 20).map((item) => (
          <li key={item.slug}>
            <Link href={itemUrl(item)}>
              <h2>{item.title}</h2>
            </Link>
            <p>{item.summary}</p>
            <p className="meta">Updated {item.updatedAt}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
