/* eslint-disable @next/next/no-html-link-for-pages -- Redesigned article routes are standalone HTML documents and require full navigation. */
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/case-studies";
import { profile } from "@/lib/profile";
export default function WorkPageClient({
  hero,
  supporting,
}: {
  hero: CaseStudy;
  supporting: CaseStudy[];
}) {
  return (
    <main id="main-content" className="mm-work-page">
      <header className="mm-page-heading mm-wrap">
        <p className="mm-eyebrow">Products. Companies. Experiments.</p>
        <h1>
          Thinking is good.
          <br />
          <em>Making is better.</em>
        </h1>
        <p className="mm-lede">
          A selection of things I’ve built, shaped, or helped bring into the
          world.
        </p>
      </header>
      <section
        className="mm-work-showcase mm-wrap"
        aria-label="Products and ventures"
      >
        <article className="mm-work-project" id="vantage">
          <div className="mm-work-project-art">
            <Image
              src="/projects/vantage-preview.png"
              alt="Vantage product artwork showing a positioning audit and playbook"
              width={1200}
              height={630}
              priority
              sizes="(max-width:700px) 95vw, 90vw"
            />
          </div>
          <div className="mm-work-project-info">
            <div>
              <p className="mm-eyebrow">
                Creator &amp; builder · A product by Olunix
              </p>
              <h2>Vantage</h2>
            </div>
            <div>
              <p>
                A positioning lab for founders. Built to turn the difficult
                questions—who is this for, why does it matter, what do we
                say—into something you can work through.
              </p>
              <div className="mm-inline-links">
                <a
                  href={profile.vantage}
                  target="_blank"
                  rel="noreferrer"
                  className="mm-text-link"
                >
                  Explore the product <ArrowUpRight size={18} />
                </a>
                <a
                  href="/articles/olunix-vantage-is-live"
                  className="mm-text-link"
                >
                  The launch story <ArrowUpRight size={18} />
                </a>
              </div>
            </div>
          </div>
        </article>
        <article className="mm-olunix-project" id="olunix">
          <div className="mm-olunix-art">
            <Image src="/olunix.svg" width={150} height={137} alt="Olunix" />
            <span>olunix</span>
          </div>
          <div>
            <p className="mm-eyebrow">Founder · Since 2024</p>
            <h2>Olunix</h2>
            <p>
              A company built around helping good products find their place in
              the world. From our beginnings as GrowByte to the work that led to
              Vantage.
            </p>
            <a
              href="https://olunix.com"
              target="_blank"
              rel="noreferrer"
              className="mm-text-link"
            >
              Visit Olunix <ArrowUpRight size={18} />
            </a>
          </div>
        </article>
        <div className="mm-small-projects">
          <article id="ovix">
            <p className="mm-eyebrow">Built &amp; shipped</p>
            <h2>Ovix</h2>
            <p>
              An AI coding agent built around a simple curiosity: what would it
              take to make the tools I wanted to use?
            </p>
            <span className="mm-project-type">AI · Developer tooling</span>
          </article>
          <article id="habits-together">
            <p className="mm-eyebrow">Product collaboration · 2024</p>
            <h2>Habits Together</h2>
            <p>
              A collaborative habit-tracking app built around accountability,
              shared progress, and showing up for each other.
            </p>
            <a
              href="https://habitstogether.app"
              target="_blank"
              rel="noreferrer"
              className="mm-text-link"
            >
              Visit the app <ArrowUpRight size={18} />
            </a>
          </article>
        </div>
      </section>
      <section className="mm-case-section mm-wrap">
        <div className="mm-section-heading">
          <div>
            <p className="mm-eyebrow">Inside the work</p>
            <h2>
              The thinking
              <br />
              <em>behind the doing.</em>
            </h2>
          </div>
          <p>Selected company and client work through Olunix.</p>
        </div>
        {[hero, ...supporting].map((study) => (
          <details className="mm-case" key={study.slug} id={study.slug}>
            <summary>
              <span>
                {study.client === "Olunix (formerly GrowByte)"
                  ? "Our own company"
                  : study.client}
              </span>
              <h3>
                {study.slug === "xpomo-tiktok"
                  ? "Building a short-form content engine"
                  : study.title}
              </h3>
              <span className="mm-case-plus" aria-hidden="true">
                +
              </span>
            </summary>
            <div className="mm-case-content">
              <p className="mm-case-subtitle">{study.subtitle}</p>
              <div>
                <h4>The challenge</h4>
                <p>{study.problem}</p>
              </div>
              <div>
                <h4>The work</h4>
                <p>{study.approach}</p>
              </div>
              <div className="mm-case-tags">{study.tags.join(" / ")}</div>
              {study.slug === "growbyte-to-olunix" && (
                <a
                  href="/articles/how-we-rebranded-from-growbyte-to-olunix"
                  className="mm-text-link"
                >
                  Read the full story <ArrowUpRight size={18} />
                </a>
              )}
            </div>
          </details>
        ))}
      </section>
      <section className="mm-work-tools mm-wrap">
        <p className="mm-eyebrow">Something useful</p>
        <h2>
          How clear is
          <br />
          <em>your positioning?</em>
        </h2>
        <p>
          I built a free grader to help founders see their message from the
          outside.
        </p>
        <Link href="/positioning-grader" className="mm-button mm-button-blue">
          Try the Positioning Grader <ArrowUpRight size={18} />
        </Link>
      </section>
    </main>
  );
}
