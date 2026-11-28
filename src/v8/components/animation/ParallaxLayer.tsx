import React, { useRef, useEffect, useCallback } from 'react';
import { useReducedMotion } from './useReducedMotion';

export interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number; // default 0.05
  maxOffset?: number; // default 16px (strict fiduciary boundary)
  mode?: 'scroll' | 'mouse'; // default 'scroll'
  direction?: 'vertical' | 'horizontal'; // default 'vertical'
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  speed = 0.05,
  maxOffset = 16,
  mode = 'scroll',
  direction = 'vertical',
  disabled = false,
  className = '',
  style = {},
}) => {
  const isReduced = useReducedMotion();
  const elementRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const isMobileOrTouch = useCallback(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.innerWidth < 1024 ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(hover: none)').matches
    );
  }, []);

  useEffect(() => {
    const node = elementRef.current;
    if (!node) return;

    const resetNode = () => {
      node.style.transform = 'none';
      node.style.willChange = 'auto';
    };

    if (disabled || isReduced || isMobileOrTouch()) {
      resetNode();
      return;
    }

    let isInView = true;
    let observer: IntersectionObserver | null = null;
    let ticking = false;

    const applyOffset = (clampedOffset: number) => {
      const formatted = clampedOffset.toFixed(1);
      node.style.transform =
        direction === 'vertical'
          ? `translate3d(0, ${formatted}px, 0)`
          : `translate3d(${formatted}px, 0, 0)`;
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (!entry) return;
          isInView = entry.isIntersecting;
          node.style.willChange = isInView && !isMobileOrTouch() ? 'transform' : 'auto';
        },
        { rootMargin: '120px 0px 120px 0px', threshold: 0 }
      );
      observer.observe(node);
    }

    if (mode === 'scroll') {
      node.style.transition = 'none';

      const handleScroll = () => {
        if (isMobileOrTouch()) {
          resetNode();
          return;
        }
        if (!isInView) return;
        if (!ticking) {
          ticking = true;
          rafRef.current = requestAnimationFrame(() => {
            try {
              const target = elementRef.current;
              if (!target || isMobileOrTouch()) {
                if (target) {
                  target.style.transform = 'none';
                  target.style.willChange = 'auto';
                }
                return;
              }
              const rect = target.getBoundingClientRect();
              const viewportHeight = window.innerHeight;
              const elementCenter = rect.top + rect.height / 2;
              const viewportCenter = viewportHeight / 2;
              const distanceFromCenter = elementCenter - viewportCenter;

              const rawOffset = distanceFromCenter * speed;
              const clampedOffset = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));
              applyOffset(clampedOffset);
            } finally {
              ticking = false;
              rafRef.current = null;
            }
          });
        }
      };

      const handleResize = () => {
        if (isMobileOrTouch()) {
          resetNode();
          return;
        }
        handleScroll();
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });
      handleScroll();

      return () => {
        observer?.disconnect();
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        resetNode();
      };
    }

    // mode === 'mouse'
    node.style.transition = 'transform 120ms ease-out';

    const handleMouseMove = (e: MouseEvent) => {
      if (!isInView || isMobileOrTouch()) return;
      if (!ticking) {
        ticking = true;
        const clientX = e.clientX;
        const clientY = e.clientY;
        rafRef.current = requestAnimationFrame(() => {
          try {
            if (!elementRef.current || isMobileOrTouch()) return;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const delta = direction === 'vertical' ? clientY - centerY : clientX - centerX;

            const rawOffset = delta * speed;
            const clampedOffset = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));
            applyOffset(clampedOffset);
          } finally {
            ticking = false;
            rafRef.current = null;
          }
        });
      }
    };

    const handleResize = () => {
      if (isMobileOrTouch()) {
        resetNode();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      resetNode();
    };
  }, [disabled, isReduced, isMobileOrTouch, mode, direction, speed, maxOffset]);

  return (
    <div
      ref={elementRef}
      className={`v8-parallax-layer ${className}`.trim()}
      style={{
        transform: 'none',
        transition: mode === 'mouse' && !isReduced && !disabled ? 'transform 120ms ease-out' : 'none',
        willChange: 'auto',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export default ParallaxLayer;
