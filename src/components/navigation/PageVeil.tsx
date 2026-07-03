'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isArticlesListDetailPair } from '@/components/navigation/articleTransitionUtils';

type Phase = 'idle' | 'cover' | 'reveal';

// Mobile gets the site's faster route-transition tempo (see responsive.css).
const isMobile = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
const coverMs = () => (isMobile() ? 300 : 380);
const revealMs = () => (isMobile() ? 480 : 640);
const FAILSAFE_MS = 2200;

/**
 * PageVeil — site-wide ink-wipe route transition. An obsidian panel sweeps up
 * to cover the page (with the mm. flourish riding its centre), the navigation
 * happens under cover, then the panel continues up and off. JS-orchestrated
 * because the native View Transitions API doesn't animate dependably across
 * App Router navigations on React 18 (see ArticleTransitionLink).
 *
 * Skips: modified clicks, external/same-path/hash links, downloads,
 * `data-no-veil` subtrees, the articles list↔detail pair (which keeps its own
 * morph), and reduced-motion users.
 */
export default function PageVeil() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('idle');
  const phaseRef = useRef<Phase>('idle');
  const timersRef = useRef<number[]>([]);

  const setPhaseSafe = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  // Intercept internal link clicks.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (phaseRef.current !== 'idle') return;

      const anchor = (e.target as Element | null)?.closest?.('a[href]');
      if (!anchor) return;
      if (anchor.getAttribute('target') === '_blank') return;
      if (anchor.hasAttribute('download')) return;
      if (anchor.closest('[data-no-veil]')) return;

      const rawHref = anchor.getAttribute('href') ?? '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let url: URL;
      try {
        url = new URL(rawHref, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      // Articles list↔detail keeps its dedicated morph transition.
      if (isArticlesListDetailPair(window.location.pathname, url.pathname)) return;

      e.preventDefault();

      const destination = url.pathname + url.search + url.hash;
      try {
        router.prefetch(url.pathname);
      } catch {
        /* prefetch is best-effort */
      }

      setPhaseSafe('cover');

      timersRef.current.push(
        window.setTimeout(() => {
          router.push(destination);
        }, coverMs()),
      );

      // Failsafe: never leave the page buried if navigation stalls.
      timersRef.current.push(
        window.setTimeout(() => {
          if (phaseRef.current === 'cover') setPhaseSafe('reveal');
        }, FAILSAFE_MS),
      );
    };

    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      clearTimers();
    };
  }, [router]);

  // New route committed → lift the veil.
  useEffect(() => {
    if (phaseRef.current !== 'cover') return;
    clearTimers();
    // A beat for the destination to paint under cover.
    const raf = requestAnimationFrame(() => setPhaseSafe('reveal'));
    timersRef.current.push(
      window.setTimeout(() => setPhaseSafe('idle'), revealMs() + 80),
    );
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <div
      className={`page-veil ${phase !== 'idle' ? `page-veil--${phase}` : ''}`}
      aria-hidden="true"
    >
      <div className="page-veil-panel">
        <span className="page-veil-edge" />
        <span className="page-veil-mark">mm.</span>
      </div>
    </div>
  );
}
