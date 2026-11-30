import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useFirmData } from '../../../context/FirmDataContext';
import { getRouteWhatsAppUrl } from '../../adapters/backendAdapter';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export const FloatingWhatsApp: React.FC = () => {
  const { data: FIRM_DATA } = useFirmData();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  // Dynamic context-aware WhatsApp click-to-chat URL based on active route
  const dynamicWhatsAppUrl = useMemo(() => {
    return getRouteWhatsAppUrl(location.pathname);
  }, [location.pathname]);

  // Contextual helper badge text
  const contextLabel = useMemo(() => {
    const p = location.pathname.toLowerCase();
    if (p.includes('income-tax')) return 'Inquire: Income Tax & ITR';
    if (p.includes('gst')) return 'Inquire: GST Notice & Filing';
    if (p.includes('company-registration')) return 'Inquire: Incorporation';
    if (p.includes('virtual-cfo')) return 'Inquire: Virtual CFO Retainer';
    if (p.includes('project-finance')) return 'Inquire: Bank DPR & Syndication';
    if (p.includes('rera')) return 'Inquire: RERA Registration';
    if (p.includes('audit')) return 'Inquire: Statutory Audit';
    if (p.includes('locations')) return 'Inquire: Sri City & Tirupati';
    return 'Chat with Chambers Desk';
  }, [location.pathname]);

  useEffect(() => {
    let rafId: number | null = null;
    let ticking = false;

    const updateVisibility = () => {
      if (typeof window !== 'undefined') {
        const next = window.scrollY > 150 || window.innerWidth >= 768;
        setIsVisible((prev) => (prev === next ? prev : next));
      }
      ticking = false;
      rafId = null;
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(updateVisibility);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    updateVisibility();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <aside
      aria-label="Direct WhatsApp Consultation"
      className={`hidden md:flex group fixed bottom-6 right-6 z-30 flex-row items-center gap-2 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      {/* Dynamic Contextual Availability Pill on Hover (Left-anchored to avoid pill collision) */}
      <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#071B14]/95 backdrop-blur-md text-[#B49A64] text-[10px] font-mono uppercase tracking-wider border border-[#B49A64]/45 shadow-lg pointer-events-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none motion-reduce:translate-x-0">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span>Direct Partner Desk</span>
      </div>

      {/* Dynamic Route-Aware WhatsApp Action */}
      <a
        href={dynamicWhatsAppUrl || FIRM_DATA.contact.whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-tactile pointer-events-auto relative flex items-center justify-center gap-2.5 min-w-[44px] min-h-[44px] px-4 py-2.5 rounded-full bg-[#183529] hover:bg-[#071B14] text-[#F1EBDD] border border-[#B49A64]/60 hover:border-[#D4AF37] shadow-editorial hover:shadow-gold-glow transition-[transform,background-color,border-color,box-shadow] duration-[180ms] ease-out hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B49A64] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1EBDD]"
        aria-label="Chat directly with CA Kavitha Vijay on WhatsApp"
      >
        <span className="relative flex h-3 w-3">
          <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
        </span>
        <WhatsAppIcon className="w-5 h-5 text-emerald-400 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        <span className="text-xs font-semibold tracking-wider hidden md:inline whitespace-nowrap">
          {contextLabel}
        </span>
      </a>
    </aside>
  );
};

export default FloatingWhatsApp;
