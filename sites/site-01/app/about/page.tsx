import type { Metadata } from "next";
import { getTaxonomy, getItems } from "@/lib/data";

const { site } = getTaxonomy();
const items = getItems();

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}, a free public directory linking to official university websites in four study destinations.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const { categories, regions } = getTaxonomy();

  return (
    <article>
      <h1>About {site.name}</h1>
      <p>{site.tagline}</p>
      <p>
        This directory indexes {items.length} university entries across{" "}
        {regions.length} destination regions and {categories.length} main
        category. Each entry lists the institution name, country, and official
        website so visitors can verify the source directly.
      </p>
      <h2>What this site provides</h2>
      <ul>
        <li>Browse universities by country or region.</li>
        <li>Open the official institution website from each entry.</li>
        <li>Compare listed destinations before visiting an admissions or application page.</li>
      </ul>
      <p>
        Directory entries are maintained as a public reference and do not
        guarantee admission, tuition pricing, program availability, or current
        enrollment figures. Always confirm details on the official website.
      </p>
    </article>
  );
}
