import { useEffect, RefObject } from 'react';
import { animate, stagger } from 'animejs';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isDesktopPointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: fine) and (min-width: 768px)').matches;
}

/**
 * Scroll-triggered staggered reveal using IntersectionObserver + Anime.js.
 * Cleans up observer and animations on unmount.
 */
export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  selector = '[data-reveal]',
  deps: unknown[] = []
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    if (prefersReducedMotion()) {
      targets.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    targets.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const visibleTargets = targets.filter(
            (el) => el.dataset.revealed !== 'true'
          );
          if (visibleTargets.length > 0) {
            visibleTargets.forEach((el) => {
              el.dataset.revealed = 'true';
            });
            animate(visibleTargets, {
              opacity: [0, 1],
              translateY: [20, 0],
              duration: 650,
              delay: stagger(70),
              ease: 'outExpo',
            });
          }
          observer.disconnect();
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Subtle magnetic hover effect for desktop buttons.
 */
export function useMagneticHover(ref: RefObject<HTMLElement | null>, strength = 0.22) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !isDesktopPointer()) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * strength;
      const y = (e.clientY - rect.top - rect.height / 2) * strength;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const handleLeave = () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);

    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, [ref, strength]);
}
