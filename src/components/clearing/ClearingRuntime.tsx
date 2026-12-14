'use client';

import { useEffect } from 'react';

/**
 * Drives the homepage from a single scroll listener.
 *
 * Publishes two numbers on <html>:
 *   --p     0 → 1 across the clearing
 *   --warm  0 → 1 across the ledger and bloom (colour arriving)
 *
 * And does the one thing CSS shouldn't: fragment removal. Deleting by class
 * on the delta each frame is O(changed) rather than O(264) style recalcs per
 * frame, and it makes things *disappear* rather than dim — which is the
 * behaviour the page is arguing about.
 */
export default function ClearingRuntime() {
  useEffect(() => {
    const root = document.documentElement;
    const act = document.getElementById('clearing-act');
    const warmZone = document.getElementById('clearing-warm');
    const counterValue = document.getElementById('clearing-counter-value');
    const counterLabel = document.getElementById('clearing-counter-label');
    const counter = document.getElementById('clearing-counter');
    if (!act || !warmZone) return;

    const fragments = Array.from(
      document.querySelectorAll<HTMLElement>('.frag'),
    ).filter((el) => el.offsetParent !== null);

    const total = fragments.length;
    let removed = 0;
    let lastCount = -1;
    let frame = 0;

    const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;

      // ── the clearing ──
      const a = act.getBoundingClientRect();
      const travel = a.height - vh;
      const p = travel > 0 ? clamp01(-a.top / travel) : 0;
      root.style.setProperty('--p', p.toFixed(4));

      // ── colour ──
      const w = warmZone.getBoundingClientRect();
      const warm = w.height > 0 ? clamp01((vh - w.top) / w.height) : 0;
      root.style.setProperty('--warm', warm.toFixed(4));

      // ── deletion ──
      // p^0.6 front-loads the removal so the very first scroll pays out
      // visibly. If it doesn't, nobody takes the second one.
      const target = Math.round(Math.pow(p, 0.6) * (total - 1));

      if (target > removed) {
        for (let i = removed; i < target; i += 1) fragments[i].classList.add('gone');
        removed = target;
      } else if (target < removed) {
        for (let i = target; i < removed; i += 1) fragments[i].classList.remove('gone');
        removed = target;
      }

      const left = total - removed;
      if (left !== lastCount) {
        lastCount = left;
        if (counterValue) counterValue.textContent = String(left);
        if (counterLabel) {
          counterLabel.textContent = left === 1 ? 'thing left' : 'things demanding you';
        }
        if (counter) counter.classList.toggle('clearing-counter--done', left <= 1);
      }

      // Tied to the ledger entering the viewport, not to --p. The survivor
      // moment plays out across the last stretch of the clearing and the nav
      // returning on top of it would step on the one beat that matters.
      document.body.classList.toggle('home-cleared', warm > 0.005);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty('--p');
      root.style.removeProperty('--warm');
      document.body.classList.remove('home-cleared');
    };
  }, []);

  return null;
}
