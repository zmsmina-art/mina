'use client';

import { useEffect } from 'react';

/**
 * Pointer-driven depth for the hero's decorative layers. Each
 * `.hero-deco-layer[data-depth]` drifts toward the cursor at its own rate
 * (higher depth = more travel), lerped on rAF so it feels weighted, not glued.
 * Desktop pointers only; sits out under reduced motion and coarse pointers.
 */
export default function HeroDecoParallax() {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stage = document.querySelector<HTMLElement>('.hero-stage');
    if (!stage) return;
    const layers = Array.from(
      stage.querySelectorAll<HTMLElement>('.hero-deco-layer[data-depth]'),
    );
    if (layers.length === 0) return;

    const depths = layers.map((el) => Number(el.dataset.depth) || 0);
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let running = false;

    const tick = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;

      layers.forEach((el, i) => {
        const d = depths[i];
        el.style.transform = `translate3d(${(curX * d).toFixed(2)}px, ${(curY * d).toFixed(2)}px, 0)`;
      });

      if (Math.abs(targetX - curX) < 0.001 && Math.abs(targetY - curY) < 0.001) {
        running = false;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (rect.bottom < 0) return; // hero fully scrolled away
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      wake();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      wake();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(rafId);
      layers.forEach((el) => {
        el.style.transform = '';
      });
    };
  }, []);

  return null;
}
