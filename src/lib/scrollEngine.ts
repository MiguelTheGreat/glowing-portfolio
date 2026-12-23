import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let activeLenis: Lenis | null = null;

/**
 * Initializes the single-RAF GSAP + Lenis loop strictly on desktop (>= 800px)
 * when prefers-reduced-motion is not enabled. Never hijacks mobile or reduced-motion scrolling.
 */
export function initSmoothScrollEngine(): () => void {
  const mm = gsap.matchMedia();

  mm.add('(min-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      smoothWheel: true,
    });
    activeLenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  });

  // Refresh ScrollTrigger measurements once self-hosted web fonts finish settling
  if (typeof document !== 'undefined' && 'fonts' in document) {
    void document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }

  return () => {
    mm.revert();
    activeLenis = null;
  };
}

/**
 * Smoothly scrolls to a target section ID while honoring reduced-motion preference
 * and never fighting Lenis when active.
 */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(target, { offset: -24, duration: 1.05 });
  } else {
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }
}
