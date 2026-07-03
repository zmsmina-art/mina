'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useGSAPContext } from './GSAPProvider';

/**
 * Global micro-interactions: magnetic buttons, 3D tilt on cards.
 * Rebinds on every route change so elements mounted by soft navigation
 * (e.g. hero buttons when arriving at "/") get wired too.
 */
export default function MicroInteractions() {
  const { ready, gsap } = useGSAPContext();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready || !gsap) return;

    // Skip on touch / reduced motion
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cleanups: (() => void)[] = [];

    const bind = () => {
    // ── 3D Tilt on cards ──
    const tiltSelectors = '.glass-panel, .stat-card, .timeline-item-shell, .feature-card, .support-card, .about-link-card';
    const tiltElements = document.querySelectorAll<HTMLElement>(tiltSelectors);
    const maxTilt = 4;
    const perspective = 800;
    const tiltSpeed = 0.35;

    tiltElements.forEach((el) => {
      el.style.transformStyle = 'preserve-3d';

      const onEnter = () => {
        gsap.to(el, { scale: 1.015, duration: tiltSpeed, ease: 'power2.out', overwrite: 'auto' });
      };

      const onMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - y) * maxTilt * 2;

        gsap.to(el, {
          rotateX,
          rotateY,
          transformPerspective: perspective,
          duration: tiltSpeed,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const onLeave = () => {
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 0.55,
          ease: 'elastic.out(1, 0.5)',
          overwrite: 'auto',
        });
      };

      el.addEventListener('mouseenter', onEnter, { passive: true });
      el.addEventListener('mousemove', onMove, { passive: true });
      el.addEventListener('mouseleave', onLeave, { passive: true });

      cleanups.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
        gsap.set(el, { clearProps: 'rotateX,rotateY,scale,transformPerspective' });
      });
    });

    // ── Magnetic pull on tagged controls ──
    const magneticEls = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    const magnetStrength = 0.34;

    magneticEls.forEach((el) => {
      const onMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);
        gsap.to(el, {
          x: x * magnetStrength,
          y: y * magnetStrength,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      const onLeave = () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      };

      el.addEventListener('mousemove', onMove, { passive: true });
      el.addEventListener('mouseleave', onLeave, { passive: true });

      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
        gsap.set(el, { clearProps: 'x,y' });
      });
    });
    };

    // Let the new route's DOM settle before querying it.
    const bindTimer = window.setTimeout(bind, 240);

    return () => {
      window.clearTimeout(bindTimer);
      cleanups.forEach((fn) => fn());
    };
  }, [ready, gsap, pathname]);

  return null;
}
