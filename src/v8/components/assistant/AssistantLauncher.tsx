import React, { useState, useEffect } from 'react';
import { MessageSquare, Sparkles } from 'lucide-react';

export interface AssistantLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const AssistantLauncher: React.FC<AssistantLauncherProps> = ({ isOpen, onToggle }) => {
  const [mobileScrolled, setMobileScrolled] = useState(false);

  // Keep mobile initial above-the-fold Hero metric strip 100% unobstructed at scrollY=0
  useEffect(() => {
    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const scrolled = typeof window !== 'undefined' ? window.scrollY > 180 : false;
      setMobileScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };
    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const showOnMobile = isOpen || mobileScrolled;

  return (
    <aside
      aria-label="Firm Assistant Launcher"
      className={`fixed bottom-20 right-3.5 sm:right-6 md:bottom-[82px] md:right-6 z-30 flex items-center transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        showOnMobile
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-2 pointer-events-none md:opacity-100 md:translate-y-0 md:pointer-events-auto'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="btn-tactile pointer-events-auto group relative flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-full bg-[#071B14]/95 backdrop-blur-sm hover:bg-[#183529] text-[#F1EBDD] border border-[#B49A64]/60 shadow-editorial transition-[transform,background-color,border-color,box-shadow] duration-[180ms] ease-out hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B49A64] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1EBDD]"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close firm assistant" : "Ask about our firm - Open firm assistant"}
      >
        <span
          className={`relative flex items-center justify-center transition-transform duration-[180ms] ease-out motion-reduce:transition-none motion-reduce:transform-none ${
            isOpen ? 'scale-95 rotate-6' : 'group-hover:scale-110'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-[#B49A64]" aria-hidden="true" />
          <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1.5" aria-hidden="true" />
        </span>
        <span className="text-xs font-semibold tracking-wider text-[#F1EBDD] group-hover:text-[#B49A64] transition-colors whitespace-nowrap hidden sm:inline">
          {isOpen ? 'Close Assistant' : 'Ask about our firm'}
        </span>
        <span className="text-xs font-semibold tracking-wider text-[#F1EBDD] group-hover:text-[#B49A64] transition-colors whitespace-nowrap sm:hidden">
          {isOpen ? 'Close' : 'Ask Firm'}
        </span>
      </button>
    </aside>
  );
};

export default AssistantLauncher;
