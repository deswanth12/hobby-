import React, { createContext, useContext, useMemo } from 'react';
import { useReducedMotion } from './useReducedMotion';
import { useInViewReveal } from './useInViewReveal';

export interface StaggerContextValue {
  isVisible: boolean;
  staggerMs: number;
  initialDelayMs: number;
  isReduced: boolean;
}

export const StaggerContext = createContext<StaggerContextValue>({
  isVisible: true,
  staggerMs: 80,
  initialDelayMs: 0,
  isReduced: false,
});

export const useStagger = () => useContext(StaggerContext);

export interface StaggerContainerProps {
  children: React.ReactNode;
  staggerMs?: number; // default 80ms (within 160-320ms / 450-750ms total sequence)
  initialDelayMs?: number; // default 0ms
  delay?: number; // alias for initialDelayMs
  threshold?: number;
  once?: boolean;
  triggerOnce?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: React.ElementType;
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  staggerMs = 80,
  initialDelayMs = 0,
  delay,
  threshold = 0.01,
  once = true,
  triggerOnce,
  className = '',
  style = {},
  as: Component = 'div',
}) => {
  const isReduced = useReducedMotion();
  const effectiveInitialDelay = delay !== undefined ? delay : initialDelayMs;
  const shouldTriggerOnce = triggerOnce !== undefined ? triggerOnce : once;

  const { ref: elementRef, isVisible } = useInViewReveal<HTMLElement>({
    threshold,
    rootMargin: '0px 0px -20px 0px',
    triggerOnce: shouldTriggerOnce,
    isReduced,
  });

  const contextValue = useMemo<StaggerContextValue>(
    () => ({
      isVisible,
      staggerMs,
      initialDelayMs: effectiveInitialDelay,
      isReduced,
    }),
    [isVisible, staggerMs, effectiveInitialDelay, isReduced]
  );

  return (
    <StaggerContext.Provider value={contextValue}>
      <Component
        ref={elementRef}
        className={`v8-stagger-container ${isVisible ? 'v8-stagger-visible' : 'v8-stagger-hidden'} ${className}`.trim()}
        style={style}
      >
        {children}
      </Component>
    </StaggerContext.Provider>
  );
};

export default StaggerContainer;
