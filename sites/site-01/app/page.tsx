import Link from "next/link";
import { getTaxonomy, getItems, itemUrl } from "@/lib/data";

export default function HomePage() {
  const { categories, regions, site } = getTaxonomy();
  const items = getItems();
  const base = site.baseUrl.replace(/\/$/, "");
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: `${base}/`,
    description: site.tagline,
  };

  return (
    <>
      <h1>{site.name}</h1>
      <p>{site.tagline}</p>
      <p className="meta">
        {categories.length} categories · {regions.length} regions · {items.length} indexed entries
      </p>
      <p>
        Browse public university records by destination country. Each entry
        keeps a link to the institution&apos;s official website so you can check
        current admissions, programs, and contact details directly.
      </p>

      <h2>Categories</h2>
      <div className="grid">
        {categories.map((c) => (
          <Link key={c.slug} href={`/${c.slug}`} className="card">
            <h2>{c.name}</h2>
            <p>{c.description}</p>
          </Link>
        ))}
      </div>

      <h2 style={{ marginTop: 32 }}>Regions</h2>
      <div className="grid">
        {regions.map((r) => (
          <Link key={r.slug} href={`/regions/${r.slug}`} className="card">
            <h2>{r.name}</h2>
            <p>Browse entries in {r.name}.</p>
          </Link>
        ))}
      </div>

      <h2 style={{ marginTop: 32 }}>Directory guide</h2>
      <p>
        Learn how to browse by country, verify an official university website,
        and compare public directory entries.{" "}
        <Link href="/guides">Read the university directory guide</Link> or use
        the{" "}
        <Link href="/guides/verify-website">
          official website verification checklist
        </Link>
        .
      </p>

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />
    </>
  );
}
