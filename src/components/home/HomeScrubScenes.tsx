'use client';

import { useEffect } from 'react';
import { useGSAPContext } from '@/components/motion/GSAPProvider';

/**
 * Scroll-scrubbed set pieces on the homepage:
 *
 * 1. Hero release — as you scroll off the hero, the centre content drifts up
 *    and dims while the decorative layer scales past you, so leaving the hero
 *    feels like pushing through it rather than it simply sliding away.
 * 2. Proof strip depth — the three metric cards travel at slightly different
 *    rates through the viewport, giving the strip physical parallax depth.
 *
 * Desktop only — on mobile the sections stack vertically, so scrub offsets
 * read as elements overlapping each other rather than depth, and the site's
 * mobile motion philosophy is "crisp short rises only". Skipped under
 * reduced motion. Entrance reveals stay owned by the data-motion system —
 * this only drives transforms that system doesn't animate (parents/containers)
 * or takes over transform ownership where CSS is told to stand down
 * (`.proof-strip--scrub`).
 */
export default function HomeScrubScenes() {
  const { ready, gsap, ScrollTrigger } = useGSAPContext();

  useEffect(() => {
    if (!ready || !gsap || !ScrollTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Desktop set pieces only — stacked mobile layouts turn scrub offsets
    // into visible element overlap.
    if (window.matchMedia('(max-width: 767px)').matches) return;

    const hero = document.querySelector<HTMLElement>('.hero-stage');
    const heroCenter = document.querySelector<HTMLElement>('.hero-center');
    const heroDeco = document.querySelector<HTMLElement>('.hero-deco');
    const strip = document.querySelector<HTMLElement>('.proof-strip');

    const ctx = gsap.context(() => {
      // ── 1. Hero release ──
      if (hero && heroCenter) {
        const heroScrub = {
          trigger: hero,
          start: 'top top',
          end: 'bottom 30%',
          scrub: 0.6,
        };

        gsap.to(heroCenter, {
          yPercent: -12,
          opacity: 0.24,
          ease: 'none',
          scrollTrigger: heroScrub,
        });

        if (heroDeco) {
          gsap.to(heroDeco, {
            scale: 1.14,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: { ...heroScrub },
          });
        }
      }

      // ── 2. Proof strip depth ──
      if (strip) {
        strip.classList.add('proof-strip--scrub');
        const cards = Array.from(strip.querySelectorAll<HTMLElement>('.proof-card'));

        cards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { y: 30 + i * 22 },
            {
              y: -(4 + i * 10),
              ease: 'none',
              scrollTrigger: {
                trigger: strip,
                start: 'top 94%',
                end: 'bottom 38%',
                scrub: 0.8,
              },
            },
          );
        });
      }
    });

    return () => {
      ctx.revert();
      strip?.classList.remove('proof-strip--scrub');
    };
  }, [ready, gsap, ScrollTrigger]);

  return null;
}
