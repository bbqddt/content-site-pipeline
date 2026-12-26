import Link from "next/link";
import DirectorySearch from "@/components/DirectorySearch";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search universities",
  description:
    "Search the Global University Directory by institution name, country, state, province, or domain.",
  alternates: { canonical: "/search" },
};

export default function SearchPage() {
  return (
    <>
      <p className="meta">
        <Link href="/">Home</Link> · Search
      </p>
      <h1>Search universities</h1>
      <p>
        Look up a university record by name, country, state, province, or
        domain. The search runs against the public directory records; official
        program and admissions details are confirmed on the institution’s
        website.
      </p>
      <DirectorySearch />
    </>
  );
}
