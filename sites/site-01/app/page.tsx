import Link from "next/link";
import { getTaxonomy, getItems, itemUrl } from "@/lib/data";

export default function HomePage() {
  const { categories, site } = getTaxonomy();
  const items = getItems();

  return (
    <>
      <h1>{site.name}</h1>
      <p className="meta">
        {categories.length} categories · {items.length} indexed entries
      </p>

      <div className="grid">
        {categories.map((c) => (
          <Link key={c.slug} href={`/${c.slug}`} className="card">
            <h2>{c.name}</h2>
            <p>{c.description}</p>
          </Link>
        ))}
      </div>

      <h2 style={{ marginTop: 32 }}>Latest entries</h2>
      <ul className="entry-list">
        {items.map((item) => (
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
