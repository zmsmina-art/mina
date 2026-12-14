/* eslint-disable @next/next/no-html-link-for-pages -- The redesigned home is a standalone HTML document and requires full navigation. */
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import "./site-chrome.css";

const links = [
  { label: "Work", href: "/work" },
  { label: "Writing", href: "/articles" },
  { label: "About", href: "/about" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);

  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };
  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (
        menu.current?.open &&
        event.target instanceof Node &&
        !menu.current.contains(event.target)
      ) {
        menu.current.open = false;
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        const focusWasInMenu = menu.current.contains(document.activeElement);
        menu.current.open = false;
        if (focusWasInMenu) menu.current.querySelector("summary")?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 801px)");
    const closeOnDesktop = () => {
      if (desktop.matches && menu.current) menu.current.open = false;
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, []);

  if (pathname === "/") return null;

  return (
    <header className="mm-chrome-header">
      <nav className="mm-chrome-nav mm-wrap" aria-label="Main navigation">
        <a
          className="mm-chrome-brand"
          href="/"
          aria-label="Mina Mankarious — Home"
          onClick={closeMenu}
        >
          <Image
            className="mm-chrome-mark"
            src="/monogram.svg"
            alt=""
            width={64}
            height={32}
            unoptimized
          />
        </a>
        <div className="mm-chrome-nav-links">
          {links.map((link) => {
            const NavigationLink = link.href === "/articles" ? "a" : Link;
            return (
              <NavigationLink
                key={link.href}
                href={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
              >
                {link.label}
              </NavigationLink>
            );
          })}
        </div>
        <details className="mm-chrome-menu" ref={menu}>
          <summary>
            Menu <Plus size={20} aria-hidden="true" />
          </summary>
          <div className="mm-chrome-menu-panel">
            {links.map((link) => {
              const NavigationLink = link.href === "/articles" ? "a" : Link;
              return (
                <NavigationLink
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  onClick={closeMenu}
                >
                  {link.label}
                  <ArrowUpRight size={22} aria-hidden="true" />
                </NavigationLink>
              );
            })}
            <Link
              href="/newsletter"
              aria-current={isCurrent("/newsletter") ? "page" : undefined}
              onClick={closeMenu}
            >
              Newsletter
              <ArrowUpRight size={22} aria-hidden="true" />
            </Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
