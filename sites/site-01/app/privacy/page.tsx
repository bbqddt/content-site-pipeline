import type { Metadata } from "next";
import { getAdConfig } from "@/lib/ad-config";

const ad = getAdConfig();

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How this directory uses analytics, advertising cookies, external links, and visitor information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article>
      <h1>Privacy Policy</h1>
      <p>Last updated: December 25, 2026</p>

      <h2>Public reference pages</h2>
      <p>
        This site is a public university directory. It does not require signup,
        does not collect profile information, and does not ask visitors to
        disclose personal details to browse entries.
      </p>

      <h2>Analytics</h2>
      {ad.analyticsId ? (
        <p>
          This site uses Google Analytics measurement ID {ad.analyticsId} to
          understand general page traffic and usage. Google Analytics may set
          cookies or use similar identifiers to report aggregate statistics.
        </p>
      ) : (
        <p>This site currently does not load analytics cookies.</p>
      )}

      <h2>Advertising</h2>
      {ad.adNetwork === "adsense" && ad.adClient ? (
        <p>
          This site participates in Google AdSense. Google and its partners may
          use cookies to serve ads based on previous visits to this site and
          other websites. You can review Google&apos;s advertising policies and
          manage ad personalization through your Google Ads settings.
        </p>
      ) : (
        <p>No advertising network code is currently active.</p>
      )}

      <h2>External links</h2>
      <p>
        Entries link to official university websites and other third-party
        pages. Those sites have their own privacy policies, cookie practices,
        and terms. This directory does not control the content or practices of
        external destinations.
      </p>

      <h2>Corrections</h2>
      <p>
        If an official link, institution name, or country grouping appears
        outdated, use the contact page to request a correction.
      </p>
    </article>
  );
}
