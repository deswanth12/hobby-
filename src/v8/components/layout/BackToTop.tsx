import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from '../animation/useReducedMotion';

const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const progressCircleRef = useRef<SVGCircleElement | null>(null);
  const isReduced = useReducedMotion();

  useEffect(() => {
    let rafId: number | null = null;
    let ticking = false;

    const update = () => {
      const docElem = document.documentElement;
      const scrollY = window.scrollY || docElem.scrollTop || 0;
      const scrollable = Math.max(docElem.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(scrollY / scrollable, 0), 1);

      setVisible(scrollY > 350);

      if (progressCircleRef.current) {
        const offset = isReduced ? 0 : RING_CIRCUMFERENCE * (1 - ratio);
        progressCircleRef.current.style.strokeDashoffset = `${offset}`;
      }

      ticking = false;
      rafId = null;
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isReduced]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: isReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-20 left-3.5 sm:left-6 md:bottom-8 md:left-8 z-30 w-11 h-11 rounded-full bg-[#071B14]/95 backdrop-blur-sm hover:bg-[#183529] text-[#B49A64] hover:text-[#F1EBDD] shadow-editorial flex items-center justify-center transition-all duration-300 hover:-translate-y-1 active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-[#B49A64] group ${
        visible
          ? 'opacity-100 visible translate-y-0 pointer-events-auto'
          : 'opacity-0 invisible translate-y-3 pointer-events-none'
      }`}
      aria-label="Scroll back to top of page"
      title="Return to top"
    >
      {/* Antique Bronze Circular Scroll Completion Ring */}
      <svg
        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        viewBox="0 0 44 44"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(180, 154, 100, 0.25)"
          strokeWidth="1.75"
        />
        <circle
          ref={progressCircleRef}
          cx="22"
          cy="22"
          r={RING_RADIUS}
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE}
          className="transition-[stroke-dashoffset] duration-75 ease-out motion-reduce:transition-none"
        />
      </svg>
      <ArrowUp className="w-4 h-4 relative z-10 transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0" />
    </button>
  );
};

export default BackToTop;
