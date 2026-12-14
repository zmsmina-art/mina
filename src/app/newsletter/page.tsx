import { Metadata } from 'next';
import NewsletterPageClient from '@/components/NewsletterPageClient';
import { profile, portraitSchema } from '@/lib/profile';

const description =
  'Notes from Mina Mankarious on building Olunix and Vantage, positioning, entrepreneurship, and the lessons behind the work. A letter, occasionally.';

export const metadata: Metadata = {
  title: 'Newsletter',
  description,
  alternates: {
    canonical: 'https://minamankarious.com/newsletter',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Newsletter | Mina Mankarious',
    description,
    url: 'https://minamankarious.com/newsletter',
    siteName: 'Mina Mankarious',
    locale: 'en_CA',
    type: 'website',
    images: [
      {
        url: profile.portrait,
        width: 900,
        height: 1200,
        alt: 'Mina Mankarious, author of the newsletter',
        type: 'image/webp',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'Newsletter | Mina Mankarious',
    description,
    site: '@minamankarious',
    creator: '@minamankarious',
    images: [
      {
        url: profile.portrait,
        alt: 'Mina Mankarious, author of the newsletter',
      },
    ],
  },
};

export default function NewsletterPage() {
  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://minamankarious.com/newsletter#webpage',
    url: 'https://minamankarious.com/newsletter',
    name: 'Newsletter | Mina Mankarious',
    description,
    inLanguage: 'en-CA',
    primaryImageOfPage: { '@id': portraitSchema['@id'] },
    dateModified: '2026-09-11',
    mainEntity: {
      '@type': 'CreativeWorkSeries',
      '@id': `${profile.url}/newsletter#newsletter`,
      name: `${profile.name}’s newsletter`,
      url: `${profile.url}/newsletter`,
      description,
      inLanguage: 'en-CA',
      author: { '@id': profile.id },
      publisher: { '@id': profile.id },
      image: { '@id': portraitSchema['@id'] },
    },
    isPartOf: {
      '@id': 'https://minamankarious.com/#website',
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
        name: 'Newsletter',
        item: 'https://minamankarious.com/newsletter',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <NewsletterPageClient />
    </>
  );
}
