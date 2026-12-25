import type { Metadata } from "next";
import { getTaxonomy } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: getTaxonomy().site.name, template: `%s | ${getTaxonomy().site.name}` },
  description: getTaxonomy().site.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { site } = getTaxonomy();
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a href="/" className="brand">
            {site.name}
          </a>
          <span className="tagline">{site.tagline}</span>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">Free public reference · No signup required</footer>
      </body>
    </html>
  );
}
