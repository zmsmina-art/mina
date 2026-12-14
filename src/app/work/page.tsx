import { Metadata } from "next";
import WorkPageClient from "@/components/WorkPageClient";
import { profile } from "@/lib/profile";
import {
  getHeroCaseStudy,
  getSupportingCaseStudies,
  getAllCaseStudies,
} from "@/data/case-studies";

export const metadata: Metadata = {
  title: "Work — Products, Ventures & Collaborations",
  description:
    "Projects, products, and company-building by Mina Mankarious, founder of Olunix and creator of Vantage. Explore the work and the thinking behind it.",
  alternates: {
    canonical: "https://minamankarious.com/work",
    languages: {
      "en-CA": "https://minamankarious.com/work",
    },
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Work — Products, Ventures & Collaborations by Mina Mankarious",
    description:
      "Projects, products, and company-building by Mina Mankarious, founder of Olunix and creator of Vantage. Explore the work and the thinking behind it.",
    url: "https://minamankarious.com/work",
    siteName: "Mina Mankarious",
    type: "website",
    images: [
      {
        url: profile.portrait,
        width: 900,
        height: 1200,
        alt: "Portrait of Mina Mankarious",
        type: "image/webp",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Work — Products, Ventures & Collaborations by Mina Mankarious",
    description:
      "Products, ventures, and selected company and client work by Mina Mankarious.",
    site: "@minamankarious",
    images: [
      {
        url: profile.portrait,
        alt: "Portrait of Mina Mankarious",
      },
    ],
    creator: "@minamankarious",
  },
};

export default function WorkPage() {
  const hero = getHeroCaseStudy();
  const supporting = getSupportingCaseStudies();
  const allStudies = getAllCaseStudies();
  const portfolioItems = [
    {
      slug: "vantage",
      name: "Vantage",
      description: "A positioning lab for founders, built by Mina Mankarious as a product by Olunix.",
    },
    {
      slug: "olunix",
      name: "Olunix",
      description: "The company Mina founded in 2024, from its beginnings as GrowByte to the work that led to Vantage.",
    },
    {
      slug: "ovix",
      name: "Ovix",
      description: "An AI coding agent built by Mina Mankarious.",
    },
    {
      slug: "habits-together",
      name: "Habits Together",
      description: "A collaboration on a habit-tracking app built around accountability and shared progress.",
    },
    ...allStudies.map((study) => ({
      slug: study.slug,
      name: study.slug === "xpomo-tiktok" ? "Building a short-form content engine" : study.title,
      description: study.subtitle,
    })),
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://minamankarious.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Work",
        item: "https://minamankarious.com/work",
      },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": "https://minamankarious.com/work#collectionpage",
    url: "https://minamankarious.com/work",
    name: "Products, Ventures & Collaborations by Mina Mankarious",
    description: "Products, companies, collaborations, and selected client work by Mina Mankarious.",
    inLanguage: "en-CA",
    author: { "@id": profile.id },
    isPartOf: {
      "@id": "https://minamankarious.com/#website",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: portfolioItems.length,
      itemListElement: portfolioItems.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        description: item.description,
        url: `${profile.url}/work#${item.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <WorkPageClient hero={hero} supporting={supporting} />
    </>
  );
}
