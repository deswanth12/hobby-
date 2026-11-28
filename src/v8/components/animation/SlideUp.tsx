import React from 'react';
import { useReducedMotion } from './useReducedMotion';
import { useInViewReveal } from './useInViewReveal';
import { MOTION_EASINGS } from './motionTokens';

export interface SlideUpProps {
  children: React.ReactNode;
  delay?: number; // ms
  duration?: number; // ms (Botanical Ledger default: 650ms)
  distance?: number; // px, default 28px
  threshold?: number;
  once?: boolean;
  triggerOnce?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: React.ElementType;
}

export const SlideUp: React.FC<SlideUpProps> = ({
  children,
  delay = 0,
  duration = 650,
  distance = 28,
  threshold = 0.01,
  once = true,
  triggerOnce,
  className = '',
  style = {},
  as: Component = 'div',
}) => {
  const isReduced = useReducedMotion();
  const shouldTriggerOnce = triggerOnce !== undefined ? triggerOnce : once;
  const { ref: elementRef, isVisible, hasSettled } = useInViewReveal<HTMLElement>({
    threshold,
    rootMargin: '0px 0px -20px 0px',
    triggerOnce: shouldTriggerOnce,
    isReduced,
    settleMs: duration + delay + 60,
  });

  const animationStyles: React.CSSProperties = isReduced
    ? {
        opacity: 1,
        transform: 'none',
        transition: 'none',
        ...style,
      }
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? hasSettled
            ? 'none'
            : 'translate3d(0, 0, 0)'
          : `translate3d(0, ${distance}px, 0)`,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: MOTION_EASINGS.standard,
        transitionDelay: `${delay}ms`,
        willChange: isVisible && !hasSettled ? 'opacity, transform' : 'auto',
        ...style,
      };

  return (
    <Component
      ref={elementRef}
      className={`v8-slide-up ${isVisible ? 'v8-slide-up-visible' : 'v8-slide-up-hidden'} ${className}`.trim()}
      style={animationStyles}
    >
      {children}
    </Component>
  );
};

export default SlideUp;
