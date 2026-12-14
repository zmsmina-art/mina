import { Metadata } from "next";
import ArticlesPageClient from "@/components/ArticlesPageClient";
import { getArticleSummaries } from "@/data/articles";
import { profile } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Articles — Building, Marketing & Perspective",
  description:
    "Essays and insights on AI startup marketing, entrepreneurship, and growth strategy. Written by Mina Mankarious, founder of Olunix and creator of Vantage and Deal Partner Program Manager at Boardy.",
  alternates: {
    canonical: "https://minamankarious.com/articles",
  },
  openGraph: {
    title: "Articles — Mina Mankarious on AI Startups, Marketing & Growth",
    description:
      "Essays and insights on AI startup marketing, entrepreneurship, and growth strategy by Mina Mankarious.",
    url: "https://minamankarious.com/articles",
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
    title: "Articles — Mina Mankarious on AI Startups, Marketing & Growth",
    description:
      "Essays and insights on AI startup marketing, entrepreneurship, and growth strategy by Mina Mankarious.",
    site: "@minamankarious",
    creator: "@minamankarious",
    images: [
      {
        url: profile.portrait,
        alt: "Portrait of Mina Mankarious",
      },
    ],
  },
};

export default function ArticlesPage() {
  const articles = getArticleSummaries();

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
        name: "Articles",
        item: "https://minamankarious.com/articles",
      },
    ],
  };

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": "https://minamankarious.com/articles/#blog",
    name: "Articles by Mina Mankarious",
    description:
      "Essays and insights on AI startup marketing, entrepreneurship, and growth strategy by Mina Mankarious, founder of Olunix and creator of Vantage and Deal Partner Program Manager at Boardy.",
    url: "https://minamankarious.com/articles",
    publisher: {
      "@type": "Person",
      "@id": "https://minamankarious.com/#person",
      name: "Mina Mankarious",
      url: `${profile.url}/about`,
    },
    isPartOf: {
      "@id": "https://minamankarious.com/#website",
    },
    blogPost: articles.map((article) => ({
      "@type": "BlogPosting",
      "@id": `${profile.url}/articles/${article.slug}#article`,
      headline: article.title,
      description: article.excerpt,
      url: `https://minamankarious.com/articles/${article.slug}`,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: {
        "@type": "Person",
        "@id": "https://minamankarious.com/#person",
        name: "Mina Mankarious",
        url: `${profile.url}/about`,
      },
      isPartOf: { "@id": `${profile.url}/articles/#blog` },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <ArticlesPageClient articles={articles} />
    </>
  );
}
