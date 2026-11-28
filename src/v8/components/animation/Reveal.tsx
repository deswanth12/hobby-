import React from 'react';
import { useReducedMotion } from './useReducedMotion';
import { useInViewReveal } from './useInViewReveal';
import { MOTION_EASINGS } from './motionTokens';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade' | 'none';

export interface RevealProps {
  children: React.ReactNode;
  direction?: RevealDirection;
  delay?: number; // ms
  duration?: number; // ms (Botanical Ledger default: 650ms)
  distance?: number; // px offset
  threshold?: number; // IntersectionObserver threshold (0 to 1)
  once?: boolean; // alias for triggerOnce
  triggerOnce?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: React.ElementType;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 650,
  distance = 24,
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

  // Compute transform based on direction
  const getInitialTransform = (): string => {
    switch (direction) {
      case 'up':
        return `translate3d(0, ${distance}px, 0)`;
      case 'down':
        return `translate3d(0, -${distance}px, 0)`;
      case 'left':
        return `translate3d(${distance}px, 0, 0)`;
      case 'right':
        return `translate3d(-${distance}px, 0, 0)`;
      case 'scale':
        return 'scale3d(0.96, 0.96, 1)';
      case 'fade':
      case 'none':
      default:
        return 'none';
    }
  };

  const hasTransform = direction !== 'fade' && direction !== 'none';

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
          ? hasSettled || !hasTransform
            ? 'none'
            : 'translate3d(0, 0, 0)'
          : getInitialTransform(),
        transitionProperty: hasTransform ? 'opacity, transform' : 'opacity',
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: MOTION_EASINGS.standard,
        transitionDelay: `${delay}ms`,
        willChange: isVisible && !hasSettled ? (hasTransform ? 'opacity, transform' : 'opacity') : 'auto',
        ...style,
      };

  return (
    <Component
      ref={elementRef}
      className={`v8-reveal ${isVisible ? 'v8-reveal-visible' : 'v8-reveal-hidden'} ${className}`.trim()}
      style={animationStyles}
    >
      {children}
    </Component>
  );
};

export default Reveal;
