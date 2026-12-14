import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import NewsletterForm from "@/components/NewsletterForm";
export default function NewsletterPageClient() {
  return (
    <main id="main-content" className="mm-newsletter-page mm-wrap">
      <div>
        <p className="mm-eyebrow">A letter, occasionally.</p>
        <h1>
          Something
          <br />
          worth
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
        <Link href="/about" rel="author" className="mb-8 flex items-center gap-4">
          <Image
            src="/headshot.webp"
            alt="Mina Mankarious"
            width={48}
            height={64}
            className="rounded-sm"
          />
          <span>
            <span className="mm-eyebrow block">Written by</span>
            <span>Mina Mankarious</span>
          </span>
        </Link>
        <span className="mm-newsletter-mark" aria-hidden="true">
          mm.
        </span>
        <ol>
          <li>Ideas you can put to work.</li>
          <li>A look behind what I’m building.</li>
          <li>A little room for perspective.</li>
        </ol>
        <Link href="/articles" className="mm-text-link">
          Read a few essays first <ArrowUpRight size={18} />
        </Link>
      </aside>
    </main>
  );
}
