import Link from "next/link";
import { getItems, getItem, getCategory, itemUrl } from "@/lib/data";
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
  return { title: item.title, description: item.summary };
}

export default async function EntryPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: catSlug, slug } = await params;
  const item = getItem(slug);
  if (!item || item.category !== catSlug) notFound();
  const category = getCategory(item.category);

  return (
    <article>
      <p className="meta">
        <Link href={`/${item.category}`}>{category?.name ?? item.category}</Link>
      </p>
      <h1>{item.title}</h1>
      <p>{item.summary}</p>

      {item.sections.map((s) => (
        <section key={s.heading} className="body-section">
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
        </section>
      ))}

      <p className="meta">
        Source:{" "}
        <a href={item.sourceUrl} rel="nofollow noopener noreferrer">
          {item.sourceName}
        </a>{" "}
        · Updated {item.updatedAt}
      </p>
    </article>
  );
}
