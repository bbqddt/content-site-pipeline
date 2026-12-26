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
      <h2>How entries are prepared</h2>
      <p>
        Each record is taken from a public higher-education source and organized
        into a consistent directory entry with the institution name, destination
        region, state or province where available, and the listed official
        domain or website. The original source link is kept on every entry so
        visitors can move directly to the institution’s own page.
      </p>
      <h2>Editorial practice</h2>
      <ul>
        <li>We group entries by country and state or province to make browsing easier.</li>
        <li>We preserve the source record date on each entry for reference.</li>
        <li>We do not invent program lists, tuition, admission requirements, or enrollment numbers when the public source does not include them.</li>
        <li>Visitors should verify the official name, location, and domain before contacting an institution or submitting an application.</li>
      </ul>
      <p>
        Directory entries are maintained as a public reference and do not
        guarantee admission, tuition pricing, program availability, or current
        enrollment figures. Always confirm details on the official website.
      </p>
    </article>
  );
}
