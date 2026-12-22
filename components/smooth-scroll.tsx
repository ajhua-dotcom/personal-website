'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

// Eased scrolling for the page: wheel and keyboard steps glide to a stop instead of
// jumping, and links to sections ease there. Touch keeps the device's own scrolling,
// and visitors who prefer reduced motion get plain native scrolling.
// Kept subtle on purpose: enough to take the edge off wheel notches, short enough that
// the page still feels like it scrolls natively.
const LERP = 0.2; // share of the remaining distance covered per frame; lower glides longer
const JUMP_SECONDS = 0.75; // length of the glide after clicking a section link
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: LERP,
      smoothKeyboard: true,
      // The explorer sidebar scrolls on its own, natively.
      allowNestedScroll: true,
      // Pauses while the mobile drawer locks the page (overflow: hidden on <html>).
      autoToggle: true,
    });

    // Section links. Lenis can handle anchors itself, but it leaves the browser's own
    // jump in place, so the two fight; this takes over the click instead. Offsets come
    // from scroll-margin and scroll-padding in the CSS, which Lenis reads.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const id = link?.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      e.preventDefault();
      history.pushState(null, '', `#${id}`);
      // A tap in the mobile drawer lands while the drawer has the page locked, and
      // unlocking resets Lenis, which would cut the glide short. So wait for the unlock.
      let waited = 0;
      const go = () => {
        if (lenis.isStopped && waited++ < 30) {
          requestAnimationFrame(go);
          return;
        }
        lenis.scrollTo(target, { duration: JUMP_SECONDS, easing: easeOutExpo, force: true });
      };
      go();
      // Keep keyboard focus with the jump, as a native anchor would (the skip link
      // relies on this). Sections themselves aren't focusable, so only move it when
      // the target is.
      if (target.tabIndex >= 0 || target.hasAttribute('tabindex')) {
        target.focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
