import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useReducedMotion } from './useReducedMotion';
import { useInViewReveal } from './useInViewReveal';

export interface CountUpProps {
  value: number;
  start?: number; // default 0
  prefix?: string;
  suffix?: string;
  decimals?: number; // default 0
  durationMs?: number; // default 1200ms (Botanical Ledger counter range: 900–1600ms)
  duration?: number;
  delayMs?: number; // default 0
  delay?: number;
  threshold?: number;
  once?: boolean;
  triggerOnce?: boolean;
  className?: string;
  style?: React.CSSProperties;
  formatNumber?: (val: number) => string;
  as?: React.ElementType;
}

export const CountUp: React.FC<CountUpProps> = ({
  value,
  start = 0,
  prefix = '',
  suffix = '',
  decimals = 0,
  durationMs = 1200,
  duration,
  delayMs = 0,
  delay,
  threshold = 0.01,
  once = true,
  triggerOnce,
  className = '',
  style = {},
  formatNumber,
  as: Component = 'span',
}) => {
  const isReduced = useReducedMotion();
  const rafRef = useRef<number | null>(null);
  const snappedForPrintRef = useRef<boolean>(false);
  const [displayValue, setDisplayValue] = useState<number>(() => (isReduced ? value : start));

  const effectiveDuration = duration !== undefined ? duration : durationMs;
  const effectiveDelay = delay !== undefined ? delay : delayMs;
  const shouldTriggerOnce = triggerOnce !== undefined ? triggerOnce : once;

  const snapToFinal = useCallback(() => {
    snappedForPrintRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setDisplayValue(value);
  }, [value]);

  const { ref: elementRef, isVisible: hasStarted } = useInViewReveal<HTMLElement>({
    threshold,
    rootMargin: '0px 0px -20px 0px',
    triggerOnce: shouldTriggerOnce,
    isReduced,
    onBeforePrint: snapToFinal,
  });

  // Reset print-snap flag after printing finishes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleAfterPrint = () => {
      snappedForPrintRef.current = false;
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  // Reduced motion: immediately render final value
  useEffect(() => {
    if (isReduced) {
      snappedForPrintRef.current = false;
      setDisplayValue(value);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }
  }, [isReduced, value]);

  // Animation frame loop
  useEffect(() => {
    if (isReduced) {
      return;
    }

    if (!hasStarted) {
      snappedForPrintRef.current = false;
      if (!shouldTriggerOnce) {
        setDisplayValue(start);
      }
      return;
    }

    if (snappedForPrintRef.current) {
      setDisplayValue(value);
      return;
    }

    if (effectiveDuration <= 0) {
      setDisplayValue(value);
      return;
    }

    let startTime: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const step = (timestamp: number) => {
      if (snappedForPrintRef.current) return;
      if (startTime === null) {
        startTime = timestamp;
      }
      const progress = timestamp - startTime;
      const progressRatio = Math.min(progress / effectiveDuration, 1);

      // easeOutCubic: 1 - (1 - t)^3
      const easeOut = 1 - Math.pow(1 - progressRatio, 3);
      const currentValue = start + (value - start) * easeOut;

      setDisplayValue(currentValue);

      if (progressRatio < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
        rafRef.current = null;
      }
    };

    if (effectiveDelay > 0) {
      timerId = setTimeout(() => {
        if (!snappedForPrintRef.current) {
          rafRef.current = requestAnimationFrame(step);
        }
      }, effectiveDelay);
    } else {
      rafRef.current = requestAnimationFrame(step);
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hasStarted, isReduced, shouldTriggerOnce, start, value, effectiveDuration, effectiveDelay]);

  // Format value with decimals and custom formatter if provided
  const formattedNumber = (): string => {
    if (formatNumber) {
      return formatNumber(displayValue);
    }
    if (decimals > 0) {
      return displayValue.toFixed(decimals);
    }
    return Math.round(displayValue).toLocaleString('en-IN');
  };

  const finalAnnouncement = `${prefix}${value}${suffix}`;

  return (
    <Component
      ref={elementRef}
      className={`v8-count-up tabular-nums font-mono ${className}`.trim()}
      style={style}
      aria-label={finalAnnouncement}
    >
      <span aria-hidden="true">
        {prefix}
        {formattedNumber()}
        {suffix}
      </span>
    </Component>
  );
};

export default CountUp;
