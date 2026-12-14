/* eslint-disable @next/next/no-html-link-for-pages -- Main pages are standalone HTML documents. */
import Image from "next/image";
import LandscapePrint from "./LandscapePrint";
import { ArrowUpRight } from "lucide-react";
import NewsletterForm from "@/components/NewsletterForm";
export default function NewsletterPageClient() {
  return (
    <main id="main-content" className="mm-newsletter-page mm-wrap">
      <div>
        <p className="mm-eyebrow">A letter, occasionally.</p>
        <h1>
          Something worth
          <br />
          <em>passing on.</em>
        </h1>
        <p className="mm-lede">
          Notes from building Olunix &amp; Vantage. Ideas about positioning,
          lessons from the work, and the things I’m still figuring out.
        </p>
        <NewsletterForm />
      </div>
      <aside className="mm-newsletter-notes">
        <a href="/about" rel="author" className="mm-author">
          <Image
            src="/headshot.webp"
            alt="mina mankarious"
            width={48}
            height={64}
            className="rounded-sm"
          />
          <span>
            <span className="mm-eyebrow block">Written by</span>
            <span>mina mankarious</span>
          </span>
        </a>
        <LandscapePrint scene="city" />
        <ol>
          <li>Ideas you can put to work.</li>
          <li>A look behind what I’m building.</li>
          <li>A little room for perspective.</li>
        </ol>
        <a href="/articles" className="mm-text-link">
          Read a few essays first <ArrowUpRight size={18} />
        </a>
      </aside>
    </main>
  );
}
