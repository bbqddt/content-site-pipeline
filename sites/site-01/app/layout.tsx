import type { Metadata } from "next";
import Link from "next/link";
import { getTaxonomy } from "@/lib/data";
import HeadScripts from "@/components/HeadScripts";
import "./globals.css";

const { site } = getTaxonomy();

export const metadata: Metadata = {
  metadataBase: new URL(site.baseUrl),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.tagline,
  alternates: { canonical: "/" },
  openGraph: {
    title: site.name,
    description: site.tagline,
    url: site.baseUrl,
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <HeadScripts />
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            {site.name}
          </Link>
          <span className="tagline">{site.tagline}</span>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <nav className="footer-nav" aria-label="Site pages">
            <Link href="/about">About</Link>
            <Link href="/search">Search</Link>
            <Link href="/guides">Guide</Link>
            <Link href="/guides/verify-website">Verify a website</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <p>Free public reference · No signup required</p>
        </footer>
      </body>
    </html>
  );
}
