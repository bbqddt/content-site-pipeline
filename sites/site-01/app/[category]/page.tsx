import Link from "next/link";
import { getTaxonomy, getCategory, getItemsByCategory, itemUrl } from "@/lib/data";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return getTaxonomy().categories.map((c) => ({ category: c.slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const items = getItemsByCategory(slug);

  return (
    <>
      <h1>{category.name}</h1>
      <p>{category.description}</p>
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
