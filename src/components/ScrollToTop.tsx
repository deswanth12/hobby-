import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const HASH_OBSERVER_TIMEOUT_MS = 5000;

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    const pathnameChanged = prevPathnameRef.current !== pathname;
    prevPathnameRef.current = pathname;

    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const rawId = hash.slice(1);
    let id = rawId;
    try {
      id = decodeURIComponent(rawId);
    } catch {
      id = rawId;
    }

    if (!id) {
      window.scrollTo(0, 0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let cancelled = false;
    let rafId: number | null = null;
    let timeoutId: number | null = null;
    let observer: MutationObserver | null = null;

    const cleanup = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };

    const scrollToTarget = (element: HTMLElement) => {
      element.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    };

    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (cancelled) return;

      const immediate = document.getElementById(id);
      if (immediate) {
        scrollToTarget(immediate);
        return;
      }

      // Reset stale scroll position while lazy route Suspense fallback is displayed
      if (pathnameChanged && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }

      if (typeof MutationObserver === 'undefined' || !document.body) {
        window.scrollTo(0, 0);
        return;
      }

      observer = new MutationObserver(() => {
        if (cancelled) return;
        const target = document.getElementById(id);
        if (!target) return;

        if (observer) {
          observer.disconnect();
          observer = null;
        }
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
          timeoutId = null;
        }

        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (!cancelled && target.isConnected) {
            scrollToTarget(target);
          }
        });
      });

      observer.observe(document.body, { childList: true, subtree: true });

      timeoutId = window.setTimeout(() => {
        cleanup();
        if (!cancelled) {
          window.scrollTo(0, 0);
        }
      }, HASH_OBSERVER_TIMEOUT_MS);
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [pathname, hash]);

  return null;
};
