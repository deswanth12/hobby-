import React, { useRef, useEffect, useCallback } from 'react';
import { useReducedMotion } from './useReducedMotion';
import { MOTION_EASINGS } from './motionTokens';

export interface MagneticButtonProps {
  children: React.ReactNode;
  strength?: number; // default 0.25 (pull factor, clamped to max ±8px)
  radius?: number; // attraction radius px, default 80px
  maxDisplacement?: number; // px, default 8px
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: React.ElementType;
  onClick?: React.MouseEventHandler;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.25,
  radius = 80,
  maxDisplacement = 8,
  disabled = false,
  className = '',
  style = {},
  as: Component = 'div',
  onClick,
  ...restProps
}) => {
  const isReduced = useReducedMotion();
  const elementRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  // Check if touch device / mobile
  const isTouchDevice = useCallback(() => {
    if (typeof window === 'undefined') return true;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(hover: none)').matches ||
      window.innerWidth < 1024
    );
  }, []);

  const resetTransform = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    rectRef.current = null;
    const node = elementRef.current;
    if (!node) return;
    node.style.transition = isReduced || disabled ? 'none' : `transform 260ms ${MOTION_EASINGS.standard}`;
    node.style.transform = 'none';
    node.style.willChange = 'auto';
  }, [isReduced, disabled]);

  const handleMouseEnter = useCallback(() => {
    if (disabled || isReduced || isTouchDevice()) return;
    const node = elementRef.current;
    if (!node) return;
    rectRef.current = node.getBoundingClientRect();
  }, [disabled, isReduced, isTouchDevice]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (disabled || isReduced || isTouchDevice()) {
        return;
      }

      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const node = elementRef.current;
        if (!node) return;

        const rect = rectRef.current ?? node.getBoundingClientRect();
        rectRef.current = rect;

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = clientX - centerX;
        const deltaY = clientY - centerY;
        const distance = Math.hypot(deltaX, deltaY);

        if (distance < radius) {
          const rawX = deltaX * strength;
          const rawY = deltaY * strength;
          const clampedX = Math.max(-maxDisplacement, Math.min(maxDisplacement, rawX));
          const clampedY = Math.max(-maxDisplacement, Math.min(maxDisplacement, rawY));

          node.style.willChange = 'transform';
          node.style.transition = `transform 180ms ${MOTION_EASINGS.standard}`;
          node.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
        } else {
          node.style.transition = `transform 260ms ${MOTION_EASINGS.standard}`;
          node.style.transform = 'none';
          node.style.willChange = 'auto';
        }
      });
    },
    [disabled, isReduced, isTouchDevice, radius, strength, maxDisplacement]
  );

  const handleMouseLeave = useCallback(() => {
    resetTransform();
  }, [resetTransform]);

  // Invalidate cached rect on scroll and reset on unmount / state change
  useEffect(() => {
    if (disabled || isReduced) {
      resetTransform();
      return;
    }

    const invalidateRect = () => {
      rectRef.current = null;
    };

    window.addEventListener('scroll', invalidateRect, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });

    return () => {
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      rectRef.current = null;
    };
  }, [disabled, isReduced, resetTransform]);

  return (
    <Component
      ref={elementRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`v8-magnetic-button inline-block ${className}`.trim()}
      style={{
        transform: 'none',
        transition: isReduced || disabled ? 'none' : `transform 260ms ${MOTION_EASINGS.standard}`,
        willChange: 'auto',
        ...style,
      }}
      {...restProps}
    >
      {children}
    </Component>
  );
};

export default MagneticButton;
