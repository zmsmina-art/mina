/* eslint-disable @next/next/no-html-link-for-pages -- The redesigned home is a standalone HTML document and requires full navigation. */
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export default function SiteFooter() {
  const pathname = usePathname();

  if (pathname === "/") {
    return (
      <footer className="mm-landing-footer">
        <div className="mm-landing-footer-inner mm-wrap">
          <span className="mm-landing-footer-copyright">
            © {new Date().getFullYear()}
            <span className="mm-landing-footer-name"> Mina Mankarious</span>
          </span>
          <nav className="mm-landing-footer-links" aria-label="Social links">
            <a
              href="https://www.linkedin.com/in/mina-mankarious"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/zmsmina-art"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href="https://x.com/minamankarious"
              target="_blank"
              rel="noopener noreferrer"
            >
              X
            </a>
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mm-chrome-footer">
      <div className="mm-chrome-footer-base mm-wrap">
        <div className="mm-chrome-footer-grid">
          <a
            className="mm-chrome-footer-brand"
            href="/"
            aria-label="Mina Mankarious — Home"
          >
            <Image
              className="mm-chrome-mark mm-chrome-mark-footer"
              src="/monogram.svg"
              alt=""
              width={64}
              height={32}
              unoptimized
            />
          </a>
          <nav className="mm-chrome-footer-links" aria-label="Social links">
            <a
              href="https://www.linkedin.com/in/mina-mankarious"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <a
              href="https://github.com/zmsmina-art"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <a
              href="https://x.com/minamankarious"
              target="_blank"
              rel="noopener noreferrer"
            >
              X <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </nav>
          <nav className="mm-chrome-footer-links mm-chrome-footer-utilities" aria-label="More from Mina">
            <Link href="/newsletter">Newsletter</Link>
            <Link href="/media">Media kit</Link>
            <Link href="/positioning-grader">Positioning Grader</Link>
          </nav>
        </div>
        <div className="mm-chrome-footer-bottom">
          <span>© {new Date().getFullYear()} Mina Mankarious</span>
          <Link href="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
