import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import {
  getAllTags,
  slugifyTag,
  getTagFromSlug,
  getArticlesByTag,
} from "@/data/articles";

// Tag archives are defined by the published article catalogue.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTags().map((tag) => ({ tag: slugifyTag(tag) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag: tagSlug } = await params;
  const tag = getTagFromSlug(tagSlug);
  if (!tag) notFound();

  const articles = getArticlesByTag(tag);
  const title = `${tag} Articles`;
  const description = `${articles.length} article${articles.length !== 1 ? "s" : ""} on ${tag.toLowerCase()} by Mina Mankarious, founder of Olunix and creator of Vantage.`;
  const image = {
    url: `https://minamankarious.com/api/og?title=${encodeURIComponent(title)}&excerpt=${encodeURIComponent(description)}`,
    width: 1200,
    height: 630,
    alt: title,
    type: "image/png",
  };

  return {
    title,
    description,
    alternates: {
      canonical: `https://minamankarious.com/articles/tag/${tagSlug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://minamankarious.com/articles/tag/${tagSlug}`,
      siteName: "Mina Mankarious",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@minamankarious",
      creator: "@minamankarious",
      images: [image],
    },
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag: tagSlug } = await params;
  const tag = getTagFromSlug(tagSlug);
  if (!tag) notFound();

  const articles = getArticlesByTag(tag);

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
      {
        "@type": "ListItem",
        position: 3,
        name: tag,
        item: `https://minamankarious.com/articles/tag/${tagSlug}`,
      },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `https://minamankarious.com/articles/tag/${tagSlug}#collection`,
    name: `${tag} Articles by Mina Mankarious`,
    description: `Articles on ${tag.toLowerCase()} by Mina Mankarious.`,
    url: `https://minamankarious.com/articles/tag/${tagSlug}`,
    isPartOf: {
      "@id": "https://minamankarious.com/articles/#blog",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `https://minamankarious.com/articles/${article.slug}`,
        name: article.title,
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
      <main
        id="main-content"
        data-section-theme="articles"
        className="mm-tag-page mm-wrap"
      >
        <div className="mm-tag-content">
          <Link
            href="/articles"
            className="mb-8 inline-flex items-center gap-2 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={14} />
            All articles
          </Link>

          <header className="mm-page-heading">
            <h1>{tag}</h1>
            <p className="mm-lede">
              {articles.length} article{articles.length !== 1 ? "s" : ""} on{" "}
              {tag.toLowerCase()} by Mina Mankarious.
            </p>
          </header>

          <ul className="mm-article-list">
            {articles.map((article, index) => (
              <li key={article.slug}>
                <ArticleCard
                  article={article}
                  index={index}
                  headingLevel="h2"
                />
              </li>
            ))}
          </ul>

          <div className="mt-12">
            <div className="site-divider mb-6" />
            <p className="text-sm text-[var(--text-dim)]">
              Browse more topics:{" "}
              {getAllTags()
                .filter((t) => t !== tag)
                .map((t, i, arr) => (
                  <span key={t}>
                    <Link
                      href={`/articles/tag/${slugifyTag(t)}`}
                      className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-gold-soft)]"
                    >
                      {t}
                    </Link>
                    {i < arr.length - 1 ? ", " : ""}
                  </span>
                ))}
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
