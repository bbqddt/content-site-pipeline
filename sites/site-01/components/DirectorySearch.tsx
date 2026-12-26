"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

interface SearchItem {
  slug: string;
  category: string;
  region: string;
  province?: string;
  title: string;
  summary: string;
  domain?: string;
  sourceUrl: string;
}

export default function DirectorySearch() {
  const [items, setItems] = useState<SearchItem[]>([]);
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("data/items.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: SearchItem[]) => {
        setItems(rows);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 20);
    return items
      .filter((item) =>
        [item.title, item.region, item.province || "", item.domain || "", item.summary]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 50);
  }, [items, query]);

  return (
    <section className="body-section">
      <label htmlFor="directory-search">Search universities</label>
      <input
        id="directory-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Name, country, state, province, or domain"
        style={{ width: "100%", marginTop: 8, padding: "10px 12px", fontSize: 16 }}
      />
      <p className="meta">
        {loaded ? `${results.length} matching record(s)` : "Loading directory…"}
      </p>
      {results.length > 0 && (
        <ul className="entry-list">
          {results.map((item) => (
            <li key={item.slug}>
              <Link href={`/${item.category}/${item.slug}`}>
                <h2>{item.title}</h2>
              </Link>
              <p>{item.summary}</p>
              <p className="meta">
                {[item.province, item.region].filter(Boolean).join(", ")}
                {item.domain ? ` · ${item.domain}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
