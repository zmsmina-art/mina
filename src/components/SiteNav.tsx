/* eslint-disable @next/next/no-html-link-for-pages -- Main pages are standalone HTML documents. */
import Image from "next/image";

export function Brand() {
  return (
    <a className="od-brand" href="/" aria-label="mina mankarious, home">
      <Image src="/assets/mm.svg" width={82} height={41} alt="" unoptimized />
    </a>
  );
}

export default function SiteNav() {
  return (
    <header className="od-header is-top">
      <div className="od-inner">
        <Brand />
        <nav className="od-links" id="od-links" aria-label="Main">
          <a href="/work">Work</a>
          <a href="/articles">Writing</a>
          <a href="/about">About</a>
          <a href="/#contact">Contact</a>
          <a className="od-mobile-news" href="/newsletter">Newsletter</a>
        </nav>
        <button type="button" className="od-menu" aria-label="Menu" aria-expanded="false" aria-controls="od-links">
          <span /><span />
        </button>
      </div>
    </header>
  );
}
