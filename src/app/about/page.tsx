import { Metadata } from 'next';
import AboutPageContent from '@/components/AboutPageContent';
import AboutChoreography from '@/components/AboutChoreography';

export const metadata: Metadata = {
  title: 'About Mina Mankarious — Entrepreneur, PM & GTM at Boardy | Founder & CEO of Olunix',
  description:
    'Mina Mankarious is PM & GTM at Boardy and Founder & CEO of Olunix. McMaster engineering student and builder at the intersection of engineering and marketing, based in Toronto.',
  alternates: {
    canonical: 'https://minamankarious.com/about',
    languages: {
      'en-US': 'https://minamankarious.com/about',
    },
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'About Mina Mankarious — Entrepreneur, PM & GTM at Boardy | Founder & CEO of Olunix',
    description:
      'Mina Mankarious is PM & GTM at Boardy and Founder & CEO of Olunix. McMaster engineering student and builder at the intersection of engineering and marketing, based in Toronto.',
    url: 'https://minamankarious.com/about',
    siteName: 'Mina Mankarious',
    type: 'profile',
    images: [
      {
        url: 'https://minamankarious.com/api/og/profile',
        width: 1200,
        height: 630,
        alt: 'Mina Mankarious - PM & GTM at Boardy | Founder & CEO of Olunix | Toronto Entrepreneur',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Mina Mankarious — Entrepreneur, PM & GTM at Boardy | Founder & CEO of Olunix',
    description:
      'Canadian entrepreneur and PM & GTM at Boardy | Founder & CEO of Olunix. McMaster engineering student turned startup operator, helping AI companies grow from Toronto.',
    site: '@minamankarious',
    images: [
      {
        url: 'https://minamankarious.com/api/og/profile',
        alt: 'Mina Mankarious - PM & GTM at Boardy | Founder & CEO of Olunix | Toronto Entrepreneur',
      },
    ],
    creator: '@minamankarious',
  },
};

export default function AboutPage() {
  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      /* ------------------------------------------------------------------
       * Canonical Person entity for the whole site.
       *
       * Defined here and ONLY here. Every other route (layout.tsx,
       * /articles, /work, /book, /newsletter, /roast, /diagnostic,
       * /positioning-grader) references it by @id. Keeping one definition
       * on the page Google treats as the profile page gives the entity a
       * single unambiguous home.
       *
       * The @id is deliberately the long-standing .../#person rather than a
       * freshly minted one: it is already referenced from 15 places and has
       * been in the index for months.
       * ---------------------------------------------------------------- */
      {
        '@type': 'Person',
        '@id': 'https://minamankarious.com/#person',
        name: 'Mina Mankarious',
        givenName: 'Mina',
        familyName: 'Mankarious',
        alternateName: 'Mina M. Mankarious',
        url: 'https://minamankarious.com',
        mainEntityOfPage: {
          '@id': 'https://minamankarious.com/about#profilepage',
        },
        // Headshot, not the OG card — this is the image Google may surface
        // in the Knowledge Panel, so it must be a portrait of the person.
        image: {
          '@type': 'ImageObject',
          '@id': 'https://minamankarious.com/#primaryimage',
          url: 'https://minamankarious.com/headshot.webp',
          contentUrl: 'https://minamankarious.com/headshot.webp',
          width: 900,
          height: 1200,
          caption: 'Mina Mankarious — PM & GTM at Boardy, Founder & CEO of Olunix',
        },
        jobTitle: 'Program Manager, Go-To-Market',
        description:
          'Mina Mankarious is PM & GTM at Boardy and Founder & CEO of Olunix, helping AI startups with positioning, growth systems, and founder-led marketing. Based in Toronto, Canada.',
        nationality: {
          '@type': 'Country',
          name: 'Canada',
        },
        birthPlace: {
          '@type': 'Place',
          name: 'Egypt',
        },
        homeLocation: {
          '@type': 'Place',
          name: 'Toronto, Ontario, Canada',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Toronto',
            addressRegion: 'Ontario',
            addressCountry: 'CA',
          },
        },
        worksFor: [
          { '@id': 'https://olunix.com/#organization' },
          {
            '@type': 'Organization',
            name: 'Boardy',
            url: 'https://boardy.ai',
            description: 'AI-powered networking platform for founders',
          },
        ],
        founder: {
          '@id': 'https://olunix.com/#organization',
        },
        alumniOf: [
          {
            '@type': 'CollegeOrUniversity',
            name: 'McMaster University',
            url: 'https://www.mcmaster.ca',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Hamilton',
              addressRegion: 'Ontario',
              addressCountry: 'CA',
            },
          },
        ],
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'degree',
          educationalLevel: 'Bachelor',
          about: {
            '@type': 'DefinedTerm',
            name: 'Automotive Engineering Technology',
          },
          recognizedBy: {
            '@type': 'CollegeOrUniversity',
            name: 'McMaster University',
            url: 'https://www.mcmaster.ca',
          },
        },
        hasOccupation: [
          {
            '@type': 'Occupation',
            name: 'Deal Partner Program Manager',
            occupationalCategory: 'Business Development',
            description: 'Running onboarding, relationships, and activation across the partner network at Boardy',
          },
          {
            '@type': 'Occupation',
            name: 'Deal Partner',
            occupationalCategory: 'Business Development',
            description: 'Building founder connections and business development pathways at Boardy',
          },
        ],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Toronto',
          addressRegion: 'Ontario',
          addressCountry: 'CA',
        },
        email: 'mina@olunix.com',
        knowsAbout: [
          'Marketing Strategy',
          'Business Consulting',
          'Startup Growth',
          'Founder-Led Marketing',
          'AI Startup Marketing',
          'Positioning Strategy',
          'Automotive Engineering',
          'Growth Systems',
        ],
        knowsLanguage: [
          {
            '@type': 'Language',
            name: 'English',
            alternateName: 'en',
          },
          {
            '@type': 'Language',
            name: 'Arabic',
            alternateName: 'ar',
          },
        ],
        gender: 'Male',
        sameAs: [
          'https://www.linkedin.com/in/mina-mankarious',
          'https://x.com/minamankarious',
          'https://olunix.com',
          'https://olunix.com/founder',
          'https://github.com/zmsmina-art',
          'https://www.youtube.com/@Mankariouss',
          'https://www.crunchbase.com/person/mina-mankarious',
          'https://theorg.com/org/boardy/org-chart/mina-mankarious',
          'https://mankarious.medium.com',
          'https://minamankarious.substack.com',
          'https://www.wikidata.org/wiki/Q138001904',
        ],
      },
      {
        '@type': 'ProfilePage',
        '@id': 'https://minamankarious.com/about#profilepage',
        url: 'https://minamankarious.com/about',
        name: 'About Mina Mankarious',
        description: 'Professional profile of Mina Mankarious, PM & GTM at Boardy | Founder & CEO of Olunix.',
        mainEntity: {
          '@id': 'https://minamankarious.com/#person',
        },
        dateCreated: '2024-09-01T00:00:00Z',
        dateModified: '2026-02-27T00:00:00Z',
        isPartOf: {
          '@id': 'https://minamankarious.com/#website',
        },
      },
      {
        '@type': 'AboutPage',
        '@id': 'https://minamankarious.com/about#aboutpage',
        url: 'https://minamankarious.com/about',
        name: 'About Mina Mankarious — Entrepreneur, PM & GTM at Boardy | Founder & CEO of Olunix',
        description:
          'Mina Mankarious is a Canadian entrepreneur and PM & GTM at Boardy and Founder & CEO of Olunix, helping AI startups with positioning, growth systems, and founder-led marketing. Based in Toronto, Ontario.',
        inLanguage: 'en-US',
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: 'https://minamankarious.com/api/og/profile',
          width: 1200,
          height: 630,
        },
        dateModified: '2026-02-27',
        mainEntity: {
          '@id': 'https://minamankarious.com/#person',
        },
        isPartOf: {
          '@id': 'https://minamankarious.com/#website',
        },
      },
      {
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
            name: 'About',
            item: 'https://minamankarious.com/about',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Who is Mina Mankarious?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Mina Mankarious is PM & GTM at Boardy, running onboarding, relationships, and activation across the partner network. He is also the Founder & CEO of Olunix, helping AI startups with positioning and growth.',
            },
          },
          {
            '@type': 'Question',
            name: 'What does Olunix do?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Olunix helps AI startups turn technical products into clear market narratives, build founder-led demand engines, and create marketing operating systems that compound. Services include positioning strategy, content systems, and growth consulting.',
            },
          },
          {
            '@type': 'Question',
            name: 'What industries does Mina Mankarious work with?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Mina primarily works with AI and technology startups at the seed to growth stage, helping them build marketing systems that scale. His background in engineering brings a systems-thinking approach to startup growth.',
            },
          },
          {
            '@type': 'Question',
            name: 'Where is Mina Mankarious based?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Mina is based in Toronto, Ontario, Canada. Olunix serves clients across North America and Europe.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <AboutChoreography />
      <AboutPageContent />
    </>
  );
}
