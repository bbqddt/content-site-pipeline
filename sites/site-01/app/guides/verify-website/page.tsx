import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How to verify an official university website",
  description:
    "A practical checklist for matching a university record, domain, contact page, and official website before contacting an institution or requesting admissions information.",
  alternates: { canonical: "/guides/verify-website" },
};

const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What should I check before contacting a university listed in this directory?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Confirm that the institution name, listed domain, contact information, and official website belong to the same organization. Open the admissions or contact page on the official site and do not send payment through a third-party directory.",
      },
    },
    {
      "@type": "Question",
      name: "Does this directory verify current admissions programs or tuition?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. The directory preserves public record details and official source links. Current programs, tuition, deadlines, entry requirements, and contact details must be confirmed directly with the university.",
      },
    },
    {
      "@type": "Question",
      name: "What should I do if an official link appears outdated?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use the contact page to report the university name, directory page, and the official website you want verified. The record can then be corrected from its public source.",
      },
    },
  ],
};

export default function VerifyUniversityWebsiteGuide() {
  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />
      <p className="meta">
        <Link href="/">Home</Link> · <Link href="/guides">Guide</Link> · Verify website
      </p>
      <h1>How to verify an official university website</h1>
      <p>
        This checklist helps you confirm that a directory entry and its website
        belong to the same institution before you request admissions
        information, compare programs, or follow an application link. The
        directory entry can identify a university; it cannot replace the
        institution’s own website for current academic decisions.
      </p>

      <section className="body-section">
        <h2>1. Match the institution name and location</h2>
        <p>
          Check that the institution name, country, and state or province in the
          directory entry match the title, about section, or contact section of
          the website you open. Some institutions share similar names across
          countries or regions, so the country and location are part of the
          verification.
        </p>
      </section>

      <section className="body-section">
        <h2>2. Confirm the official domain</h2>
        <p>
          Compare the listed domain with the website address shown in the
          browser address bar. A university’s official contact or admissions
          page should be reachable from that organization’s own website. If
          the link redirects to a third-party admission broker, agent portal,
          or unrelated site, treat the destination as unverified.
        </p>
      </section>

      <section className="body-section">
        <h2>3. Open admissions, contact, and about pages</h2>
        <p>
          Look for an admissions, contact, or about page on the official site.
          Use those pages to confirm current programs, deadlines, entry
          requirements, tuition, scholarships, and how the university prefers
          applicants to reach out. Directory records and older brochures may
          be out of date.
        </p>
      </section>

      <section className="body-section">
        <h2>4. Keep official requests on the official site</h2>
        <p>
          Do not pay an application fee, submit personal documents, or share
          account details through a link supplied by a separate directory,
          ranking site, or agent. Return to the official university website and
          use the contact or admissions channel published there.
        </p>
      </section>

      <section className="body-section">
        <h2>Questions about university verification</h2>
        <dl>
          <dt>What should I check before contacting a university listed here?</dt>
          <dd>
            Confirm that the institution name, listed domain, contact
            information, and official website belong to the same organization.
          </dd>
          <dt>Does this directory verify current admissions or tuition?</dt>
          <dd>
            No. Current programs, tuition, deadlines, requirements, and contact
            details must be checked directly with the university.
          </dd>
          <dt>What if a link appears outdated?</dt>
          <dd>
            Report it through the contact page with the university name and
            affected directory page.
          </dd>
        </dl>
      </section>

      <p className="meta">
        <Link href="/guides">Back to all guides</Link> ·{" "}
        <Link href="/search">Search universities</Link>
      </p>
    </article>
  );
}
