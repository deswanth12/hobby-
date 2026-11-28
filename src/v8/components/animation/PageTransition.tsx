import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';
import { MOTION_EASINGS } from './motionTokens';

export interface PageTransitionProps {
  children: React.ReactNode;
  durationMs?: number; // default 280ms
  duration?: number;
  locationKey?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  durationMs = 280,
  duration,
  locationKey,
  className = '',
  style = {},
}) => {
  const isReduced = useReducedMotion();
  const effectiveDuration = duration !== undefined ? duration : durationMs;

  const prevLocationKeyRef = useRef<string | undefined>(locationKey);
  const rafOuterRef = useRef<number | null>(null);
  const rafInnerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const effectiveDurationRef = useRef<number>(effectiveDuration);
  effectiveDurationRef.current = effectiveDuration;
  const [isEntered, setIsEntered] = useState<boolean>(true);
  const [hasSettled, setHasSettled] = useState<boolean>(true);

  const clearPendingEntrance = () => {
    if (rafOuterRef.current !== null) {
      cancelAnimationFrame(rafOuterRef.current);
      rafOuterRef.current = null;
    }
    if (rafInnerRef.current !== null) {
      cancelAnimationFrame(rafInnerRef.current);
      rafInnerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  };

  const triggerEntrance = () => {
    clearPendingEntrance();

    setHasSettled(false);
    setIsEntered(false);
    rafOuterRef.current = requestAnimationFrame(() => {
      rafOuterRef.current = null;
      rafInnerRef.current = requestAnimationFrame(() => {
        rafInnerRef.current = null;
        setIsEntered(true);
        settleTimerRef.current = window.setTimeout(() => {
          settleTimerRef.current = null;
          setHasSettled(true);
        }, Math.max(0, effectiveDurationRef.current) + 50);
      });
    });
  };

  useEffect(() => {
    if (isReduced) {
      clearPendingEntrance();
      setIsEntered(true);
      setHasSettled(true);
      prevLocationKeyRef.current = locationKey;
      return;
    }

    if (locationKey !== undefined && locationKey !== prevLocationKeyRef.current) {
      prevLocationKeyRef.current = locationKey;
      triggerEntrance();
    }
  }, [locationKey, isReduced]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = () => {
      if (!isReduced) {
        triggerEntrance();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      clearPendingEntrance();
    };
  }, [isReduced]);

  const animationStyles: React.CSSProperties = isReduced
    ? {
        opacity: 1,
        transform: 'none',
        transition: 'none',
        willChange: 'auto',
        ...style,
      }
    : {
        opacity: isEntered ? 1 : 0.94,
        transform: isEntered
          ? hasSettled
            ? 'none'
            : 'translate3d(0, 0, 0)'
          : 'translate3d(0, 6px, 0)',
        transitionProperty: 'opacity, transform',
        transitionDuration: `${effectiveDuration}ms`,
        transitionTimingFunction: MOTION_EASINGS.standard,
        willChange: isEntered && !hasSettled ? 'opacity, transform' : 'auto',
        ...style,
      };

  return (
    <div
      className={`v8-page-transition ${className}`.trim()}
      style={animationStyles}
    >
      {children}
    </div>
  );
};

export default PageTransition;
