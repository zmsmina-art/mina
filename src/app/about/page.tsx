import type { Metadata } from "next";
import AboutPageContent from "@/components/AboutPageContent";
import { profile } from "@/lib/profile";
export const metadata: Metadata = {
  title: "About — Founder of Olunix & Creator of Vantage",
  description:
    "Mina Mankarious founded Olunix, created Vantage and manages Boardy's Deal Partner program. Studying Automotive Engineering Technology at McMaster; expected completion December 2026.",
  alternates: { canonical: `${profile.url}/about` },
  openGraph: {
    title: `About ${profile.name}`,
    description: profile.description,
    url: `${profile.url}/about`,
    type: "profile",
    firstName: "Mina",
    lastName: "Mankarious",
    username: "minamankarious",
    images: [
      {
        url: `${profile.url}/headshot.webp`,
        width: 900,
        height: 1200,
        alt: profile.name,
      },
    ],
  },
};
export default function AboutPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": ["ProfilePage", "AboutPage"],
    "@id": `${profile.url}/about#profilepage`,
    url: `${profile.url}/about`,
    name: `About ${profile.name}`,
    description: profile.description,
    mainEntity: { "@id": profile.id },
    primaryImageOfPage: { "@id": `${profile.url}/#primaryimage` },
    dateModified: profile.updatedAtDateTime,
    inLanguage: "en-CA",
    isPartOf: { "@id": `${profile.url}/#website` },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <AboutPageContent />
    </>
  );
}
