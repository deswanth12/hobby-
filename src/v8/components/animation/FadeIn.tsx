import React from 'react';
import { useReducedMotion } from './useReducedMotion';
import { useInViewReveal } from './useInViewReveal';
import { MOTION_EASINGS } from './motionTokens';

export interface FadeInProps {
  children: React.ReactNode;
  delay?: number; // ms
  duration?: number; // ms (Botanical Ledger default: 550ms)
  threshold?: number;
  once?: boolean;
  triggerOnce?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: React.ElementType;
}

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 550,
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
        transition: 'none',
        ...style,
      }
    : {
        opacity: isVisible ? 1 : 0,
        transitionProperty: 'opacity',
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: MOTION_EASINGS.standard,
        transitionDelay: `${delay}ms`,
        willChange: isVisible && !hasSettled ? 'opacity' : 'auto',
        ...style,
      };

  return (
    <Component
      ref={elementRef}
      className={`v8-fade-in ${isVisible ? 'v8-fade-in-visible' : 'v8-fade-in-hidden'} ${className}`.trim()}
      style={animationStyles}
    >
      {children}
    </Component>
  );
};

export default FadeIn;
