import type { Metadata } from "next";
import BookingPageClient from "@/components/BookingPageClient";

export const metadata: Metadata = {
  title: "Book a Call",
  description:
    "Schedule a 30-minute strategy call with Mina Mankarious, founder of Olunix and creator of Vantage and Deal Partner Program Manager at Boardy. Discuss positioning, growth, or business development.",
  alternates: {
    canonical: "https://minamankarious.com/book",
  },
  openGraph: {
    title: "Book a Call with mina mankarious — AI Startup Strategy",
    description:
      "Schedule a 30-minute strategy call with Mina Mankarious, founder of Olunix and creator of Vantage and Deal Partner Program Manager at Boardy. Discuss positioning, growth, or business development.",
    url: "https://minamankarious.com/book",
    siteName: "Mina Mankarious",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://minamankarious.com/headshot.webp",
        width: 900,
        height: 1200,
        alt: "Book a Call with Mina Mankarious",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Book a Call with mina mankarious — AI Startup Strategy",
    description:
      "Schedule a 30-minute strategy call with Mina Mankarious, founder of Olunix and creator of Vantage and Deal Partner Program Manager at Boardy. Discuss positioning, growth, or business development.",
    images: [
      {
        url: "https://minamankarious.com/headshot.webp",
        alt: "Book a Call with Mina Mankarious",
      },
    ],
  },
};

export default function BookPage() {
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
        name: "Book a Call",
        item: "https://minamankarious.com/book",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <BookingPageClient />
    </>
  );
}
