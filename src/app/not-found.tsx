/* eslint-disable @next/next/no-html-link-for-pages -- Main pages are standalone HTML documents. */
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Page Not Found",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main-content" className="mm-lost">
      <p className="mm-eyebrow">404 · Page not found</p>
      <h1>Off the <em>map.</em></h1>
      <p className="mm-lede">The link may be outdated, or the page may have moved.</p>
      <nav className="mm-lost-actions" aria-label="Find another page">
        <a href="/" className="accent-btn">Go home <ArrowRight size={18} /></a>
        <a href="/articles" className="ghost-btn">Read articles</a>
      </nav>
    </main>
  );
}
