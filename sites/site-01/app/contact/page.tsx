import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description: "Request corrections to university entries, official website links, or outdated directory information.",
  alternates: { canonical: "/contact" },
};

const issuesUrl = "https://github.com/bbqddt/content-site-pipeline/issues";

export default function ContactPage() {
  return (
    <article>
      <h1>Contact</h1>
      <p>
        For entry corrections, broken official website links, outdated country
        groupings, or source-removal requests, open a public issue in the
        project repository:
      </p>
      <p>
        <Link href={issuesUrl}>{issuesUrl}</Link>
      </p>
      <p>
        Include the university name, the affected directory page, and the
        official website or corrected information you want verified. This
        directory does not handle admissions, applications, tuition, or student
        support; those requests must go through the official institution.
      </p>
    </article>
  );
}
