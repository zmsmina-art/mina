import { ArrowUpRight } from "lucide-react";
import { profile, portraitSchema, vantageSchema } from "@/lib/profile";
import GlassNavigation from "@/components/home/GlassNavigation";
import "./home.css";

export default function Home() {
  return (
    <main id="main-content" className="mm-home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": `${profile.url}/#webpage`,
                url: profile.url,
                name: profile.title,
                description: profile.description,
                mainEntity: { "@id": profile.id },
                primaryImageOfPage: { "@id": portraitSchema["@id"] },
                isPartOf: { "@id": `${profile.url}/#website` },
                inLanguage: "en-CA",
              },
              vantageSchema,
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />

      <h1 id="home-name" className="mm-home-name">Mina Mankarious</h1>
      <section className="mm-glass-landing" aria-labelledby="home-name">
        <GlassNavigation />
        <a href="mailto:mina@olunix.com" className="mm-home-contact">
          Let’s talk <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}
