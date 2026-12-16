import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { biography, shortBiography, mediaUpdatedAt } from "@/lib/media";
import { profile, publicProfiles } from "@/lib/profile";
import "./media.css";

const description =
  "Mina Mankarious's media kit: biography, portrait photographs, and official profiles. Founder of Olunix and creator of Vantage, based in Toronto.";

export const metadata: Metadata = {
  title: "Media Kit — Biography & Photos",
  description,
  alternates: { canonical: `${profile.url}/media` },
  openGraph: {
    type: "website",
    title: "mina mankarious — Media Kit",
    description,
    url: `${profile.url}/media`,
    images: [{ url: profile.portrait, width: 900, height: 1200, type: "image/webp", alt: "Portrait of Mina Mankarious" }],
  },
  twitter: {
    card: "summary",
    title: "mina mankarious — Media Kit",
    description,
    images: [profile.portrait],
  },
};

// The downloadable press copy retains conventional capitalization.
function displayCopy(text: string) {
  return text.replace(/\b(Mina|Mankarious)\b/g, name => name.toLowerCase());
}

export default function MediaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${profile.url}/media#webpage`,
        url: `${profile.url}/media`,
        name: "Mina Mankarious — Media Kit",
        description,
        about: { "@id": profile.id },
        publisher: { "@id": profile.id },
        primaryImageOfPage: { "@id": `${profile.url}/#primaryimage` },
        isPartOf: { "@id": `${profile.url}/#website` },
        dateModified: mediaUpdatedAt,
        inLanguage: "en-CA",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: profile.url },
          { "@type": "ListItem", position: 2, name: "Media kit", item: `${profile.url}/media` },
        ],
      },
    ],
  };
  return (
    <main id="main-content" className="mm-media-page mm-wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="mm-media-hero">
        <div className="mm-media-intro">
          <p className="mm-eyebrow">Media kit</p>
          <h1>mina<br /><em>mankarious</em></h1>
          <p className="mm-lede">A proper introduction.</p>
          <a href="#biography" className="mm-text-link">Get the details <ArrowDown size={18} /></a>
          <dl className="mm-media-facts">
            <div><dt>Building</dt><dd><a href="https://olunix.com">Olunix</a> &amp; <a href={profile.vantage}>Vantage</a></dd></div>
            <div><dt>Also at</dt><dd><a href="https://boardy.ai">Boardy</a> · Deal Partner program</dd></div>
            <div><dt>Based in</dt><dd>Toronto, Canada</dd></div>
            <div><dt>Education</dt><dd>McMaster University · expected completion December 2026</dd></div>
          </dl>
        </div>
        <figure className="mm-media-portrait">
          <Image src="/assets/portrait/mina-1500.webp" alt="Portrait of mina mankarious, founder of Olunix" width={1500} height={2000} priority quality={90} sizes="(max-width: 760px) min(90vw, 440px), min(34vw, 440px)" />
          <figcaption>
            <span>mina mankarious</span>
            <a href="/headshot.jpg" download="mina-mankarious-portrait.jpg">Download JPG <Download size={15} /></a>
          </figcaption>
        </figure>
      </header>
      <section id="biography" className="mm-media-section" aria-labelledby="bio-heading">
        <div className="mm-media-section-label">
          <p className="mm-eyebrow">In a few words</p>
          <h2 id="bio-heading">The biography.</h2>
          <a href="/media/bio.txt" download="mina-mankarious-bio.txt" className="mm-text-link">Download both bios <Download size={17} /></a>
        </div>
        <div className="mm-media-bios">
          <div><h3>Short biography</h3><p>{displayCopy(shortBiography)}</p></div>
          <div><h3>Longer biography</h3><p>{displayCopy(biography)}</p></div>
          <a href="/about" className="mm-text-link">More about mina <ArrowUpRight size={18} /></a>
        </div>
      </section>
      <section className="mm-media-section" aria-labelledby="profiles-heading">
        <div className="mm-media-section-label">
          <p className="mm-eyebrow">Find the source</p>
          <h2 id="profiles-heading">Official profiles.</h2>
          <p>My work and writing, around the web.</p>
        </div>
        <div className="mm-media-profile-list">
          {publicProfiles.map((item) => (
            <a href={item.url} rel="me" key={item.name}>
              <span>{item.name}</span><span>{displayCopy(item.label)}</span><ArrowUpRight size={20} />
            </a>
          ))}
        </div>
      </section>
      <p className="mm-media-updated">Updated <time dateTime={mediaUpdatedAt}>{new Date(`${mediaUpdatedAt}T00:00:00Z`).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></p>
    </main>
  );
}
