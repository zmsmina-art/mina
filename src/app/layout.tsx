import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { profile, personSchema, organizationSchema } from "@/lib/profile";
import "./globals.css";
import "./overhaul.css";
import "./route-surfaces.css";

const switzer = localFont({
  src: [
    { path: "../../public/fonts/switzer-regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/switzer-medium.woff2", weight: "500 700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-switzer",
});
const cormorant = localFont({
  src: [
    { path: "../../public/fonts/cormorant-latin.woff2", weight: "300 700", style: "normal" },
    { path: "../../public/fonts/cormorant-italic-latin.woff2", weight: "300 700", style: "italic" },
  ],
  display: "swap",
  variable: "--font-cormorant",
});

export const viewport: Viewport = { themeColor: "#08090d", colorScheme: "dark" };
export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: profile.title, template: "%s | Mina Mankarious" },
  description: profile.description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: `${profile.url}/about` }],
  creator: profile.name,
  publisher: profile.name,
  alternates: {
    canonical: profile.url,
    types: { "application/rss+xml": `${profile.url}/feed.xml` },
  },
  manifest: "/manifest.json?v=20260921-single-m",
  openGraph: {
    title: profile.title,
    description: profile.description,
    url: profile.url,
    siteName: profile.name,
    locale: "en_CA",
    type: "website",
    images: [
      {
        url: `${profile.url}/headshot.webp`,
        width: 900,
        height: 1200,
        alt: profile.title,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: profile.title,
    description: profile.description,
    creator: "@minamankarious",
    images: [`${profile.url}/headshot.webp`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=20260921-single-m", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg?v=20260921-single-m", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: "/favicon.ico?v=20260921-single-m",
    apple: [{ url: "/apple-icon.png?v=20260921-single-m", type: "image/png", sizes: "180x180" }],
  },
  verification: { google: "rZIuYERXXV18304PIGZJZUQ1C9Re4szYlDOskfurCxY" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      personSchema,
      organizationSchema,
      {
        "@type": "WebSite",
        "@id": `${profile.url}/#website`,
        url: profile.url,
        name: profile.name,
        description: profile.description,
        publisher: { "@id": profile.id },
        inLanguage: "en-CA",
      },
    ],
  };
  return (
    <html lang="en" className={`${switzer.variable} ${cormorant.variable}`}>
      <head>
        <link rel="me" href={profile.linkedin} />
        <link rel="me" href={profile.github} />
        <link rel="me" href="https://www.wikidata.org/wiki/Q138001904" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Mina Mankarious"
          href="/feed.xml"
        />
      </head>
      <body className="mm-site antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <SiteNav />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <div className="mm-page-shell">
          {children}
          <SiteFooter />
        </div>
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
