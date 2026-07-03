'use client';

import { useEffect, useRef } from 'react';
import { useGSAPContext } from '@/components/motion/GSAPProvider';

/**
 * A section seam that reads as a "rung" on the page spine: a content-width
 * hairline plus a calligraphic flourish riding its centre. When GSAP is
 * available the ink draws with scroll (scrubbed, so scrolling back un-draws
 * it); otherwise the original `data-motion` CSS transition draws it once on
 * reveal. Its left end lines up with the spine's node tick, so it belongs to
 * the same linework.
 */
export default function ScriptDivider() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { ready, gsap, ScrollTrigger } = useGSAPContext();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready || !gsap || !ScrollTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const path = root.querySelector<SVGPathElement>('.script-divider-path');
    const rule = root.querySelector<HTMLElement>('.script-divider-rule');
    const dots = root.querySelectorAll<SVGCircleElement>('.script-divider-dot');
    if (!path || !rule) return;

    const length = path.getTotalLength();
    root.classList.add('script-divider--scrub');
    path.style.strokeDasharray = `${length}`;

    const ctx = gsap.context(() => {
      const scrollTrigger = {
        trigger: root,
        start: 'top 96%',
        end: 'top 56%',
        scrub: 0.7,
      };

      gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger });
      gsap.fromTo(
        path,
        { strokeDashoffset: length },
        { strokeDashoffset: 0, ease: 'none', scrollTrigger: { ...scrollTrigger } },
      );
      if (dots.length > 0) {
        gsap.fromTo(
          dots,
          { opacity: 0 },
          {
            opacity: 0.85,
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top 72%', end: 'top 56%', scrub: 0.7 },
          },
        );
      }
    }, root);

    return () => {
      ctx.revert();
      root.classList.remove('script-divider--scrub');
      path.style.strokeDasharray = '';
    };
  }, [ready, gsap, ScrollTrigger]);

  return (
    <div ref={rootRef} className="script-divider page-gutter" data-motion="fade" aria-hidden="true">
      <div className="script-divider-inner">
        <span className="script-divider-rule" />
        <svg
          className="script-divider-svg"
          viewBox="0 0 260 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            className="script-divider-path"
            d="M6 22 C 44 4, 78 38, 112 21 C 132 11, 130 30, 150 21 C 188 4, 222 36, 254 18"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle className="script-divider-dot" cx="6" cy="22" r="1.8" fill="currentColor" />
          <circle className="script-divider-dot" cx="254" cy="18" r="1.8" fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}
