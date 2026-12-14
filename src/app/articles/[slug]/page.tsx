import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticleBySlug, getAllArticlesSorted, getRelatedArticles } from '@/data/articles';
import ArticlePageClient from '@/components/ArticlePageClient';
import { profile } from '@/lib/profile';

export const dynamicParams = false;

// Reviewed, representative images that also appear in these articles' bodies.
// Articles without an appropriate content image omit this optional schema field.
const articleImages: Record<string, { path: string; width: number; height: number }> = {
  'your-marketing-isnt-broken-it-was-never-engineered': {
    path: '/marketing-not-engineered.png', width: 1408, height: 768,
  },
  'the-pursuit-of-something-better': {
    path: '/toronto-night.webp', width: 1200, height: 673,
  },
  'hi-im-mina': {
    path: '/mina-mankarious-headshot.webp', width: 781, height: 771,
  },
};

const author = {
  '@type': 'Person',
  '@id': profile.id,
  name: profile.name,
  url: `${profile.url}/about`,
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = getAllArticlesSorted();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return { title: 'Article Not Found' };
  }

  const ogImageUrl = `https://minamankarious.com/api/og?title=${encodeURIComponent(article.title)}&excerpt=${encodeURIComponent(article.excerpt)}`;

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `https://minamankarious.com/articles/${article.slug}`,
    },
    openGraph: {
      title: `${article.title} | Mina Mankarious`,
      description: article.excerpt,
      url: `https://minamankarious.com/articles/${article.slug}`,
      siteName: 'Mina Mankarious',
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      section: article.tags[0],
      authors: [`${profile.url}/about`],
      tags: article.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: article.title,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      site: '@minamankarious',
      creator: '@minamankarious',
      images: [
        {
          url: ogImageUrl,
          alt: article.title,
        },
      ],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const articleUrl = `${profile.url}/articles/${article.slug}`;
  const contentImage = articleImages[article.slug];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${articleUrl}#article`,
    headline: article.title,
    description: article.excerpt,
    image: contentImage ? {
      '@type': 'ImageObject',
      url: `${profile.url}${contentImage.path}`,
      width: contentImage.width,
      height: contentImage.height,
    } : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author,
    publisher: author,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    url: articleUrl,
    keywords: article.tags.join(', '),
    inLanguage: 'en-CA',
    wordCount: article.content.split(/\s+/).length,
    timeRequired: `PT${parseInt(article.readingTime)}M`,
    isPartOf: {
      '@id': `${profile.url}/articles/#blog`,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://minamankarious.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Articles',
        item: 'https://minamankarious.com/articles',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `https://minamankarious.com/articles/${article.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <ArticlePageClient article={article} relatedArticles={getRelatedArticles(article.slug, 3)} />
    </>
  );
}
