import Link from "next/link";
import { getTaxonomy, getItems } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "University directory guide",
  description:
    "How to browse the Global University Directory, verify an official university website, compare public directory entries, and confirm admissions or program details directly with the institution.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  const { regions } = getTaxonomy();
  const items = getItems();

  return (
    <>
      <p className="meta">
        <Link href="/">Home</Link> · Guide
      </p>
      <h1>University directory guide</h1>
      <p>
        This guide explains how to use {items.length} public university records
        in the United States, Canada, the United Kingdom, and Australia. Each
        entry preserves the public source record and official website link;
        admissions, programs, tuition, deadlines, and contact details must be
        confirmed on the university’s own website.
      </p>

      <section className="body-section">
        <h2>1. Browse by destination country</h2>
        <p>
          Start from a country page to see the public directory records for that
          destination. Countries with state or province records are grouped
          under a state/province section so you can narrow the list by location.
        </p>
        <div className="grid">
          {regions.map((region) => (
            <Link key={region.slug} href={`/regions/${region.slug}`} className="card">
              <h2>{region.name}</h2>
              <p>Open university records for {region.name}.</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="body-section">
        <h2>2. Verify the official website</h2>
        <p>
          On a university entry, check that the listed institution name, domain,
          and source link match the official website. Before requesting
          information or paying any fee, open the official site directly and
          look for admissions, contact, or support pages rather than relying on
          a third-party directory.
        </p>
        <ul>
          <li>Compare the institution name with the website title and contact page.</li>
          <li>Check that the listed domain belongs to the institution’s official web presence.</li>
          <li>Use the official website for current deadlines, tuition, programs, and admission requirements.</li>
        </ul>
      </section>

      <section className="body-section">
        <h2>3. Verify the official website before contacting</h2>
        <p>
          Before requesting admissions information, match the institution name,
          location, listed domain, and contact page. The dedicated checklist
          explains how to keep official requests on the university’s own site:{" "}
          <Link href="/guides/verify-website">
            How to verify an official university website
          </Link>
          .
        </p>
      </section>

      <section className="body-section">
        <h2>4. Compare public directory entries</h2>
        <p>
          When comparing universities, record the country, state or province
          when available, official domain, and source link. The directory entry
          can help you identify institutions before your own research; it does
          not replace institution-specific brochures, rankings, or admissions
          decisions.
        </p>
      </section>

      <section className="body-section">
        <h2>5. What this directory does not include</h2>
        <p>
          This site does not store admissions quotas, tuition amounts, scholarship
          decisions, campus photographs, or program lists as verified facts.
          Those details change frequently and should be checked on the official
          university website. If a record appears incomplete or incorrect, use
          the contact page to report the source issue.
        </p>
      </section>
    </>
  );
}
