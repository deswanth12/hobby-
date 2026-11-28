import { useEffect, useRef, useState } from 'react';

export interface UseInViewRevealOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
  disabled?: boolean;
  isReduced?: boolean;
  settleMs?: number;
  onBeforePrint?: () => void;
}

export interface UseInViewRevealResult<T extends HTMLElement = HTMLElement> {
  ref: React.RefObject<T>;
  isVisible: boolean;
  hasSettled: boolean;
}

/**
 * Shared scroll-reveal hook for V8 Botanical Ledger animation primitives.
 * Guarantees zero stuck-hidden states via:
 * - Safe low threshold (0.01) for tall mobile sections
 * - Mount geometry check (scrolled-past rect.bottom <= 0 & initial viewport)
 * - IntersectionObserver (intersecting OR boundingClientRect.bottom <= 0)
 * - Keyboard focusin auto-reveal
 * - beforeprint instant reveal + optional snap callback
 * - Passive rAF scroll catch-up listener (unregisters once revealed when triggerOnce)
 * - Post-settle will-change release
 */
export function useInViewReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.01,
  rootMargin = '0px 0px -20px 0px',
  triggerOnce = true,
  disabled = false,
  isReduced = false,
  settleMs = 750,
  onBeforePrint,
}: UseInViewRevealOptions = {}): UseInViewRevealResult<T> {
  const ref = useRef<T>(null);
  const startVisible = Boolean(isReduced || disabled);
  const [isVisible, setIsVisible] = useState<boolean>(startVisible);
  const [hasSettled, setHasSettled] = useState<boolean>(startVisible);

  const onBeforePrintRef = useRef(onBeforePrint);
  onBeforePrintRef.current = onBeforePrint;

  useEffect(() => {
    if (isReduced || disabled) {
      setIsVisible(true);
      setHasSettled(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      setHasSettled(true);
      return;
    }

    let revealed = false;
    let mountRafId: number | null = null;
    let scrollRafId: number | null = null;
    let scrollTicking = false;
    let observer: IntersectionObserver | null = null;
    let scrollAttached = false;
    let focusAttached = false;

    const detachRevealListeners = () => {
      if (observer) {
        observer.unobserve(node);
      }
      if (focusAttached) {
        node.removeEventListener('focusin', handleFocusIn);
        focusAttached = false;
      }
      if (scrollAttached) {
        window.removeEventListener('scroll', handleScroll);
        scrollAttached = false;
      }
    };

    const revealNow = () => {
      if (!revealed) {
        revealed = true;
        setIsVisible(true);
      }
      if (triggerOnce) {
        detachRevealListeners();
      }
    };

    const handleFocusIn = () => {
      revealNow();
    };

    const handleBeforePrint = () => {
      onBeforePrintRef.current?.();
      revealNow();
    };

    const handleScroll = () => {
      if (scrollTicking) return;
      scrollTicking = true;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollTicking = false;
        const rect = node.getBoundingClientRect();
        const scrollBottom = window.innerHeight + window.scrollY;
        const docHeight = document.documentElement.scrollHeight;
        const isNearBottom = scrollBottom >= docHeight - 120;

        if (
          rect.bottom <= 0 ||
          (rect.top < window.innerHeight - 12 && rect.bottom > 0) ||
          (isNearBottom && rect.top < window.innerHeight)
        ) {
          revealNow();
        }
      });
    };

    // Always keep beforeprint active so mid-animation prints snap cleanly
    window.addEventListener('beforeprint', handleBeforePrint);

    const rect = node.getBoundingClientRect();

    // Case 1: Already scrolled past above the viewport (e.g. anchor jump / reload)
    if (rect.bottom <= 0) {
      revealed = true;
      setIsVisible(true);
      if (triggerOnce) {
        return () => {
          window.removeEventListener('beforeprint', handleBeforePrint);
        };
      }
    } else if (rect.top < window.innerHeight && rect.bottom > 0) {
      // Case 2: Within initial viewport — trigger smoothly on next animation frame
      mountRafId = window.requestAnimationFrame(() => {
        revealNow();
      });
      if (triggerOnce) {
        return () => {
          if (mountRafId !== null) window.cancelAnimationFrame(mountRafId);
          window.removeEventListener('beforeprint', handleBeforePrint);
        };
      }
    }

    observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry) return;
        if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
          revealNow();
        } else if (!triggerOnce) {
          revealed = false;
          setIsVisible(false);
          setHasSettled(false);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(node);

    node.addEventListener('focusin', handleFocusIn, { passive: true });
    focusAttached = true;

    window.addEventListener('scroll', handleScroll, { passive: true });
    scrollAttached = true;

    return () => {
      if (mountRafId !== null) window.cancelAnimationFrame(mountRafId);
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      if (observer) observer.disconnect();
      if (focusAttached) node.removeEventListener('focusin', handleFocusIn);
      if (scrollAttached) window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeprint', handleBeforePrint);
    };
  }, [threshold, rootMargin, triggerOnce, disabled, isReduced]);

  // Release will-change after entrance transition completes
  useEffect(() => {
    if (isReduced || disabled) {
      setHasSettled(true);
      return;
    }

    if (!isVisible) {
      setHasSettled(false);
      return;
    }

    const timerId = window.setTimeout(() => {
      setHasSettled(true);
    }, Math.max(0, settleMs));

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isVisible, isReduced, disabled, settleMs]);

  return { ref, isVisible, hasSettled };
}

export default useInViewReveal;
