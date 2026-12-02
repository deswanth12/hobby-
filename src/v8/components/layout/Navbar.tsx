import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone, Mail, MapPin, ChevronDown, Menu, MessageSquare, ArrowRight, ShieldCheck } from 'lucide-react';
import { CrestMonogram } from '../common/CrestMonogram';
import { ChambersStatusIndicator } from '../common/ChambersStatusIndicator';
import { ScrollProgress } from './ScrollProgress';
import { useFirmData } from '../../../context/FirmDataContext';
import { getRouteWhatsAppUrl } from '../../adapters/backendAdapter';

export interface NavbarProps {
  onOpenMobileDrawer?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenMobileDrawer }) => {
  const { data: FIRM_DATA } = useFirmData();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const servicesTriggerRef = useRef<HTMLAnchorElement>(null);
  const servicesContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const suppressFocusOpenRef = useRef(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof window === 'undefined') return;
    const updateHeight = () => {
      document.documentElement.style.setProperty('--ka-nav-height', `${Math.round(el.getBoundingClientRect().height)}px`);
    };
    updateHeight();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHeight) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateHeight, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const closeServicesDropdown = (restoreFocus: boolean) => {
    setServicesDropdownOpen(false);
    if (
      restoreFocus &&
      servicesContainerRef.current?.contains(document.activeElement) &&
      document.activeElement !== servicesTriggerRef.current
    ) {
      suppressFocusOpenRef.current = true;
      try {
        servicesTriggerRef.current?.focus();
      } finally {
        suppressFocusOpenRef.current = false;
      }
    }
  };

  useEffect(() => {
    let rafId: number | null = null;
    let ticking = false;

    const updateScrollState = () => {
      const next = window.scrollY > 20;
      setIsScrolled((prev) => (prev === next ? prev : next));
      ticking = false;
      rafId = null;
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateScrollState();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    setServicesDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!servicesDropdownOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeServicesDropdown(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [servicesDropdownOpen]);

  const practiceCorridors = [
    { label: 'Audit & Assurance', path: '/services/audit-assurance', desc: 'Statutory, Internal & Tax Audits' },
    { label: 'Direct Tax & ITR', path: '/services/income-tax-consultant-tirupati', desc: 'Corporate Tax & Dispute Resolution' },
    { label: 'Indirect Tax & GST', path: '/services/gst-consultant-tirupati', desc: 'Filing, Audit & Departmental Appeals' },
    { label: 'Corporate Secretarial', path: '/services/company-registration-tirupati', desc: 'ROC, LLP & Company Incorporations' },
    { label: 'Virtual CFO Advisory', path: '/services/virtual-cfo-tirupati', desc: 'CMA Management & Financial Steering' },
    { label: 'Real Estate RERA', path: '/services/rera-consultant-tirupati', desc: 'Project Registrations & Quarterly Filings' },
  ];

  return (
    <header ref={headerRef} className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* Top Utility Desk (Desktop / Tablet) */}
      <div className="hidden md:block bg-[#04100C] text-[#AAB4A0] border-b border-[#B49A64]/20 text-[11px] py-1.5 px-4 sm:px-6 lg:px-6 xl:px-8">
        <div className="max-w-7xl mx-auto flex flex-nowrap items-center justify-between gap-2 lg:gap-3 min-w-0">
          {/* Credentials attribution */}
          <div className="flex items-center gap-2 lg:gap-2.5 min-w-0">
            <span className="flex items-center gap-1.5 text-[#F1EBDD] font-medium whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B49A64] shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Chartered Accountants (ICAI) &amp; Cost Accountants (ICMAI)</span>
              <span className="2xl:hidden">ICAI &amp; ICMAI Practice</span>
            </span>
            <span className="hidden lg:inline text-[#B49A64]/40" aria-hidden="true">•</span>
            <span className="hidden lg:inline text-[#B49A64] font-semibold whitespace-nowrap">CA Kavitha Vijay, CMA AIR 49</span>
          </div>

          {/* Direct channels & location */}
          <div className="flex items-center gap-2 lg:gap-2.5 xl:gap-3.5 shrink-0 min-w-0">
            <a
              href={`tel:${FIRM_DATA.contact.primaryPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1 hover:text-[#F1EBDD] transition-colors whitespace-nowrap py-0.5"
            >
              <Phone className="w-3 h-3 text-[#B49A64] shrink-0" aria-hidden="true" />
              <span>{FIRM_DATA.contact.primaryPhone}</span>
            </a>

            <span className="hidden xl:inline text-[#B49A64]/40" aria-hidden="true">|</span>

            <a
              href={`mailto:${FIRM_DATA.contact.email}`}
              className="hidden xl:inline-flex items-center gap-1 hover:text-[#F1EBDD] transition-colors whitespace-nowrap py-0.5"
            >
              <Mail className="w-3 h-3 text-[#B49A64] shrink-0" aria-hidden="true" />
              <span>{FIRM_DATA.contact.email}</span>
            </a>

            <span className="hidden 2xl:inline text-[#B49A64]/40" aria-hidden="true">|</span>

            <span className="hidden 2xl:flex items-center gap-1 whitespace-nowrap">
              <MapPin className="w-3 h-3 text-[#B49A64] shrink-0" aria-hidden="true" />
              <span>Pan-India Practice</span>
            </span>

            <span className="text-[#B49A64]/40" aria-hidden="true">|</span>

            <div className="shrink-0 min-w-0">
              <ChambersStatusIndicator variant="compact" theme="dark" showDetail={false} className="lg:hidden" />
              <ChambersStatusIndicator variant="compact" theme="dark" showDetail={true} className="hidden lg:inline-flex" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#071B14]/95 backdrop-blur-md shadow-editorial border-b border-[#B49A64]/30 py-2.5'
            : 'bg-[#071B14] border-b border-[#B49A64]/20 py-3.5'
        }`}
        aria-label="Main Navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 xl:px-8 flex items-center justify-between gap-2 lg:gap-3 xl:gap-6 min-w-0">
          {/* Brand Mark with CrestMonogram */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0 min-w-0 min-h-[44px]" aria-label="Kavitha & Associates Homepage">
            <div className="transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
              <CrestMonogram variant="compact" size="md" />
            </div>
            <div className="shrink-0">
              <span className="block font-serif font-bold text-base sm:text-lg xl:text-xl tracking-tight text-[#F1EBDD] group-hover:text-[#B49A64] transition-colors whitespace-nowrap">
                Kavitha &amp; Associates
              </span>
              <span className="block text-[9px] sm:text-[10px] xl:text-[11px] font-semibold text-[#B49A64] uppercase tracking-[0.14em] xl:tracking-[0.16em] whitespace-nowrap">
                Chartered Accountants
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 2xl:gap-2 shrink-0">
            <Link
              to="/"
              data-active={location.pathname === '/' ? 'true' : 'false'}
              className={`nav-link-underline min-h-[44px] inline-flex items-center px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                location.pathname === '/' ? 'text-[#B49A64] bg-[#183529]' : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
              }`}
            >
              Home
            </Link>

            <Link
              to="/about"
              data-active={location.pathname === '/about' ? 'true' : 'false'}
              className={`nav-link-underline min-h-[44px] inline-flex items-center px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                location.pathname === '/about' ? 'text-[#B49A64] bg-[#183529]' : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
              }`}
            >
              The Firm
            </Link>

            <Link
              to="/leadership"
              data-active={location.pathname === '/leadership' ? 'true' : 'false'}
              className={`nav-link-underline min-h-[44px] inline-flex items-center px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                location.pathname === '/leadership' ? 'text-[#B49A64] bg-[#183529]' : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
              }`}
            >
              Leadership
            </Link>

            {/* Practice Disciplines Dropdown */}
            <div
              ref={servicesContainerRef}
              className="relative"
              onMouseEnter={() => setServicesDropdownOpen(true)}
              onMouseLeave={() => setServicesDropdownOpen(false)}
              onFocus={(e) => {
                if (suppressFocusOpenRef.current) return;
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setServicesDropdownOpen(true);
                }
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setServicesDropdownOpen(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && servicesDropdownOpen) {
                  e.stopPropagation();
                  closeServicesDropdown(true);
                }
              }}
            >
              <Link
                ref={servicesTriggerRef}
                to="/services"
                onClick={() => setServicesDropdownOpen(false)}
                data-active={location.pathname.startsWith('/services') ? 'true' : 'false'}
                className={`nav-link-underline min-h-[44px] inline-flex items-center gap-1 px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                  location.pathname.startsWith('/services')
                    ? 'text-[#B49A64] bg-[#183529]'
                    : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
                }`}
                aria-expanded={servicesDropdownOpen}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-300 ease-editorial motion-reduce:transition-none ${servicesDropdownOpen ? 'rotate-180' : ''}`}
                />
              </Link>

              <div
                aria-hidden={!servicesDropdownOpen}
                className={`absolute top-full left-0 w-80 pt-2 z-50 transition-[opacity,transform,visibility] duration-200 ease-editorial origin-top motion-reduce:transition-none ${
                  servicesDropdownOpen
                    ? 'opacity-100 visible translate-y-0 scale-100 pointer-events-auto'
                    : 'opacity-0 invisible -translate-y-1.5 scale-[0.98] pointer-events-none'
                }`}
              >
                <div className="p-3 rounded-2xl bg-[#0B241C]/[0.98] backdrop-blur-md border border-[#B49A64]/45 shadow-2xl space-y-1 relative overflow-hidden">
                  <div className="absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64] to-transparent" aria-hidden="true" />
                  <Link
                    to="/services"
                    tabIndex={servicesDropdownOpen ? 0 : -1}
                    onClick={() => setServicesDropdownOpen(false)}
                    className="block p-2.5 rounded-xl bg-[#183529] hover:bg-[#B49A64] text-[#B49A64] hover:text-[#071B14] text-xs font-bold transition-all duration-200 border border-[#B49A64]/20"
                  >
                    All Practice Disciplines Overview →
                  </Link>
                  <div className="h-[1px] bg-[#B49A64]/20 my-1" />
                  {practiceCorridors.map((c) => (
                    <Link
                      key={c.path}
                      to={c.path}
                      tabIndex={servicesDropdownOpen ? 0 : -1}
                      onClick={() => setServicesDropdownOpen(false)}
                      className="block p-2 rounded-xl hover:bg-[#183529]/80 transition-all duration-200 group/item"
                    >
                      <div className="font-serif font-bold text-xs text-[#F1EBDD] group-hover/item:text-[#B49A64] motion-safe:group-hover/item:translate-x-1 transition-all duration-200 motion-reduce:transition-none">
                        {c.label}
                      </div>
                      <div className="text-[10px] text-[#AAB4A0] leading-tight mt-0.5">
                        {c.desc}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              to="/industries"
              data-active={location.pathname === '/industries' ? 'true' : 'false'}
              className={`nav-link-underline min-h-[44px] inline-flex items-center px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                location.pathname === '/industries' ? 'text-[#B49A64] bg-[#183529]' : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
              }`}
            >
              Industries
            </Link>

            {/* Articles & Insights Link (Strictly to="/blog" per Test 13.2) */}
            <Link
              to="/blog"
              data-active={location.pathname.startsWith('/blog') ? 'true' : 'false'}
              className={`nav-link-underline min-h-[44px] inline-flex items-center px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                location.pathname.startsWith('/blog') ? 'text-[#B49A64] bg-[#183529]' : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
              }`}
            >
              Insights
            </Link>

            <Link
              to="/contact"
              data-active={location.pathname === '/contact' ? 'true' : 'false'}
              className={`nav-link-underline min-h-[44px] inline-flex items-center px-2.5 py-2 2xl:px-3 rounded-lg text-[11px] xl:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors duration-150 ${
                location.pathname === '/contact' ? 'text-[#B49A64] bg-[#183529]' : 'text-[#F1EBDD] hover:text-[#B49A64] hover:bg-[#183529]/40'
              }`}
            >
              Contact
            </Link>

            {/* Hidden semantic link to ensure route continuity */}
            <Link to="/locations" className="hidden" aria-hidden="true" tabIndex={-1}>
              Locations
            </Link>
          </div>

          {/* Desktop Right CTAs */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3 shrink-0">
            <a
              href={getRouteWhatsAppUrl(location.pathname)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#183529] hover:bg-[#294B39] text-[#F1EBDD] border border-emerald-500/40 text-[11px] xl:text-xs font-medium transition-colors duration-150 min-h-[44px] shrink-0"
              aria-label="Direct WhatsApp consultation"
              title="Direct WhatsApp consultation"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">WhatsApp</span>
            </a>

            <Link
              to="/contact"
              className="consultation-cta btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 xl:px-4 2xl:px-5 xl:py-2.5 rounded-full bg-[#B49A64] bg-gradient-to-br from-[#C5A059] via-[#B49A64] to-[#9E844E] hover:from-[#D4AF37] hover:via-[#C5A059] hover:to-[#B49A64] text-[#071B14] text-[11px] xl:text-xs font-semibold uppercase tracking-wider transition-[transform,box-shadow,border-color] duration-200 ease-out shadow-md hover:shadow-gold-glow border border-[#C5A059]/60 min-h-[44px] shrink-0 btn-shimmer whitespace-nowrap group"
            >
              <span className="hidden xl:inline">Request Consultation</span>
              <span className="xl:hidden">Consultation</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 text-[#071B14] shrink-0" />
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            className="lg:hidden w-11 h-11 rounded-full bg-[#183529] hover:bg-[#294B39] text-[#B49A64] border border-[#B49A64]/40 flex items-center justify-center transition-colors min-h-[44px] min-w-[44px] shrink-0"
            aria-label="Open mobile navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>
      {/* Pinned Page Reading Progress Indicator */}
      <ScrollProgress />
    </header>
  );
};

export default Navbar;
