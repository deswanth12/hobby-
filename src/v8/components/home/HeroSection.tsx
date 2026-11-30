import React, { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useFirmProfile } from '../../adapters/backendAdapter';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { DotGrid, OrbitalSphere, FlowingCurves, ArchitecturalLines, DecorativeLayer } from '../decorative';
import { useReducedMotion } from '../animation/useReducedMotion';

interface HeroMetricCardProps {
  value: number;
  label: string;
  suffix?: string;
  badgePrefix?: string;
  durationMs?: number;
  delayMs?: number;
}

const HeroMetricCard: React.FC<HeroMetricCardProps> = ({
  value,
  label,
  suffix = '',
  badgePrefix,
  durationMs = 550,
  delayMs = 0,
}) => {
  const isReduced = useReducedMotion();
  const initialStart = isReduced ? value : Math.round(value * 0.72);
  const [displayValue, setDisplayValue] = useState<number>(() => initialStart);
  const [hasStarted, setHasStarted] = useState<boolean>(isReduced);
  const [isComplete, setIsComplete] = useState<boolean>(isReduced);
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const delayTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const snappedForPrintRef = React.useRef<boolean>(false);

  // Trigger when element enters viewport, is already above viewport (deep-anchor load), or before print
  useEffect(() => {
    if (isReduced) {
      snappedForPrintRef.current = false;
      setDisplayValue(value);
      setIsComplete(true);
      setHasStarted(true);
      return;
    }

    const node = cardRef.current;
    if (!node) return;

    const handleBeforePrint = () => {
      snappedForPrintRef.current = true;
      if (delayTimerRef.current !== null) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setDisplayValue(value);
      setIsComplete(true);
      setHasStarted(true);
    };

    const handleAfterPrint = () => {
      snappedForPrintRef.current = false;
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeprint', handleBeforePrint);
      window.addEventListener('afterprint', handleAfterPrint);
    }

    let observer: IntersectionObserver | null = null;
    const rect = node.getBoundingClientRect();

    if (rect.bottom <= 0) {
      // Already scrolled past (e.g. direct deep-anchor visit to #practice-areas)
      setDisplayValue(value);
      setIsComplete(true);
      setHasStarted(true);
    } else if (typeof window !== 'undefined' && rect.top < window.innerHeight && rect.bottom > 0) {
      // Immediately visible in initial viewport
      setHasStarted(true);
    } else if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setHasStarted(true);
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry && (entry.isIntersecting || entry.boundingClientRect.bottom <= 0)) {
            setHasStarted(true);
            observer?.disconnect();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(node);
    }

    return () => {
      observer?.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('beforeprint', handleBeforePrint);
        window.removeEventListener('afterprint', handleAfterPrint);
      }
    };
  }, [isReduced, value]);

  // Execute smooth mechanical odometer-style rolling counter animation
  const runAnimation = React.useCallback((customDuration?: number) => {
    if (isReduced || snappedForPrintRef.current) {
      setDisplayValue(value);
      setIsComplete(true);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    setIsComplete(false);
    const startVal = Math.round(value * 0.72);
    const duration = customDuration || durationMs;
    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (snappedForPrintRef.current) {
        rafRef.current = null;
        return;
      }
      if (startTime === null) startTime = timestamp;
      const progress = timestamp - startTime;
      const progressRatio = Math.min(progress / duration, 1);
      // easeOutQuart: 1 - (1 - t)^4 (silky mechanical deceleration)
      const easeOut = 1 - Math.pow(1 - progressRatio, 4);
      const current = Math.round(startVal + (value - startVal) * easeOut);
      setDisplayValue(current);

      if (progressRatio < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
        setIsComplete(true);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [value, durationMs, isReduced]);

  useEffect(() => {
    if (!hasStarted || isReduced || snappedForPrintRef.current) return;
    delayTimerRef.current = setTimeout(() => {
      delayTimerRef.current = null;
      if (!snappedForPrintRef.current) {
        runAnimation();
      }
    }, delayMs);
    return () => {
      if (delayTimerRef.current !== null) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hasStarted, delayMs, runAnimation, isReduced]);

  const formattedNumber = displayValue.toLocaleString('en-IN');
  const fullLabel = badgePrefix ? `${badgePrefix} ${value} ${label}` : `${value}${suffix} ${label}`;

  return (
    <div
      ref={cardRef}
      className="relative surface-sheen bg-gradient-to-b from-[#143226]/95 via-[#0B241C] to-[#061510] border border-[#B49A64]/35 rounded-xl px-2 py-3 sm:px-2.5 sm:py-4 text-center group hover:border-[#C5A059] hover:shadow-[0_12px_32px_rgba(180,154,100,0.25)] transition-[border-color,box-shadow] duration-300 ease-editorial motion-reduce:transition-none overflow-hidden cursor-default select-none shadow-[0_8px_24px_rgba(7,27,20,0.6)]"
      role="group"
      aria-label={fullLabel}
    >
      {/* Top Metallic Hairline Accent */}
      <div 
        className="absolute inset-x-2 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/60 to-transparent group-hover:via-[#D4AF37] transition-all duration-300" 
        aria-hidden="true" 
      />

      {/* Subtle Radial Atmosphere Bloom on Hover */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 motion-reduce:hidden"
        style={{
          background: 'radial-gradient(140px circle at 50% 25%, rgba(180, 154, 100, 0.18), transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Dynamic Corner Brass Brackets (Quiet Luxury Architectural Accent) */}
      <span 
        className="absolute top-1.5 left-1.5 w-1.5 h-1.5 border-t border-l border-[#B49A64]/50 group-hover:border-[#C5A059] motion-safe:group-hover:w-2.5 motion-safe:group-hover:h-2.5 transition-all duration-300 motion-reduce:transition-none pointer-events-none" 
        aria-hidden="true" 
      />
      <span 
        className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 border-b border-r border-[#B49A64]/50 group-hover:border-[#C5A059] motion-safe:group-hover:w-2.5 motion-safe:group-hover:h-2.5 transition-all duration-300 motion-reduce:transition-none pointer-events-none" 
        aria-hidden="true" 
      />

      {/* Animated Numeric Value with Precision Tabular Alignment */}
      <div className="relative z-10 flex items-baseline justify-center font-serif text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#F1EBDD] tabular-nums tracking-tight leading-none group-hover:text-white transition-colors">
        {badgePrefix ? (
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-widest text-[#B49A64] uppercase px-1.5 py-0.5 rounded-sm bg-[#183529] border border-[#B49A64]/60 group-hover:border-[#C5A059] group-hover:text-[#F1EBDD] transition-colors shadow-xs">
              {badgePrefix}
            </span>
            <span className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#F1EBDD] drop-shadow-[0_2px_8px_rgba(180,154,100,0.18)]">
              {displayValue}
            </span>
          </div>
        ) : (
          <>
            <span className="drop-shadow-[0_2px_8px_rgba(180,154,100,0.18)]">{formattedNumber}</span>
            {suffix && (
              <span
                className={`text-[#B49A64] group-hover:text-[#D4AF37] transition-colors ${
                  suffix.trim().length > 2
                    ? 'font-mono text-xs sm:text-sm font-bold ml-1 tracking-tight'
                    : 'font-serif text-lg sm:text-xl font-normal ml-0.5'
                }`}
              >
                {suffix}
              </span>
            )}
          </>
        )}
      </div>

      {/* Descriptive Kicker Label */}
      <div className="relative z-10 text-[8px] sm:text-[9px] xl:text-[10px] font-sans font-semibold text-[#B49A64] tracking-[0.04em] sm:tracking-[0.05em] xl:tracking-[0.07em] uppercase mt-1.5 group-hover:text-[#F1EBDD] transition-colors leading-tight whitespace-nowrap">
        {label}
      </div>

      {/* Bottom Kinetic Precision Hairline Indicator */}
      <div 
        className={`absolute inset-x-4 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/50 to-transparent transition-all duration-700 ${
          isComplete ? 'opacity-80 scale-x-100' : 'opacity-20 scale-x-50'
        } group-hover:via-[#D4AF37] group-hover:opacity-100`}
        aria-hidden="true"
      />
    </div>
  );
};

export const HeroSection: React.FC = () => {
  const firmProfile = useFirmProfile();
  const isReduced = useReducedMotion();
  const heroRef = React.useRef<HTMLElement | null>(null);
  const spotRafRef = React.useRef<number | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isReduced || e.pointerType === 'touch' || !heroRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (spotRafRef.current !== null) {
      cancelAnimationFrame(spotRafRef.current);
    }
    spotRafRef.current = requestAnimationFrame(() => {
      spotRafRef.current = null;
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--hero-spot-x', `${clientX - rect.left}px`);
      el.style.setProperty('--hero-spot-y', `${clientY - rect.top}px`);
      el.style.setProperty('--hero-spot-opacity', '1');
    });
  };

  const handlePointerLeave = () => {
    if (spotRafRef.current !== null) {
      cancelAnimationFrame(spotRafRef.current);
      spotRafRef.current = null;
    }
    heroRef.current?.style.setProperty('--hero-spot-opacity', '0');
  };

  useEffect(() => {
    if (isReduced) {
      if (spotRafRef.current !== null) {
        cancelAnimationFrame(spotRafRef.current);
        spotRafRef.current = null;
      }
      heroRef.current?.style.setProperty('--hero-spot-opacity', '0');
    }
    return () => {
      if (spotRafRef.current !== null) {
        cancelAnimationFrame(spotRafRef.current);
        spotRafRef.current = null;
      }
    };
  }, [isReduced]);

  const TICKER_ITEMS = [
    'Statutory Audit & Assurance',
    'Direct Tax Litigation & Advisory',
    'GST Compliance & Audit Defense',
    'MCA Corporate Governance & ROC',
    'RERA Certifications & Assurance',
    'Virtual CFO Services',
    'Internal Financial Controls (ICFR)',
    'Transfer Pricing & International Tax',
  ];
  // 4x duplication guarantees mathematically seamless loop with animate-marquee-track
  const repeatedTicker = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      id="hero"
      className="bg-[#071B14] text-[#F1EBDD] pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-10 border-b border-[#B49A64]/20 relative overflow-hidden texture-architectural-lines scroll-mt-28"
    >
      <div id="hero-section" className="scroll-mt-28" />

      {/* Interactive Linear / Stripe Style Cursor Spotlight (Quiet Luxury Antique Bronze Aura, CSS Variable Driven) */}
      {!isReduced && (
        <div
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 ease-out hidden md:block motion-reduce:hidden"
          style={{
            opacity: 'var(--hero-spot-opacity, 0)',
            background: 'radial-gradient(650px circle at var(--hero-spot-x, 50%) var(--hero-spot-y, 35%), rgba(180, 154, 100, 0.12), transparent 70%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Editorial Luxury Atmosphere Lighting with Subtle Organic Breathing */}
      <div data-continuous-motion="true" className="absolute -top-40 -left-40 w-96 h-96 bg-[#183529]/60 rounded-full blur-3xl pointer-events-none animate-pulse-slow motion-reduce:animate-none" aria-hidden="true" />
      <div data-continuous-motion="true" className="absolute top-1/3 -right-32 w-[420px] h-[420px] bg-[#B49A64]/10 rounded-full blur-[120px] pointer-events-none animate-float-subtle motion-reduce:animate-none" aria-hidden="true" />
      <div data-continuous-motion="true" className="absolute bottom-0 left-1/3 w-80 h-80 bg-[#0B241C]/80 rounded-full blur-2xl pointer-events-none animate-pulse-slow motion-reduce:animate-none" aria-hidden="true" />

      {/* Ambient Decorative System */}
      <DecorativeLayer>
        {/* Subtle Dotted Pattern in Top Corner */}
        <DotGrid
          variant="bronze"
          width={260}
          height={260}
          className="absolute -top-8 -right-8 sm:top-2 sm:right-4 opacity-25"
        />

        {/* Ambient Flowing Curves along bottom horizon */}
        <FlowingCurves
          variant="bronze"
          direction="horizontal"
          height={90}
          className="absolute bottom-0 inset-x-0 opacity-15"
        />
      </DecorativeLayer>

      {/* Precision Dot System Top-Left Anchor */}
      <div className="absolute top-6 left-6 pointer-events-none hidden lg:block opacity-35" aria-hidden="true">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          {[0, 16, 32].map((x) =>
            [0, 16, 32].map((y) => (
              <circle key={`${x}-${y}`} cx={x + 4} cy={y + 4} r="1.5" fill="#B49A64" />
            ))
          )}
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          
          {/* Left 7 Columns: Editorial Narrative & Exactly 2 Dual CTAs */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            
            {/* Institutional Kicker & Eyebrow Pill */}
            <div className="v8-hero-cascade flex items-center gap-2 flex-wrap" style={{ animationDelay: '0ms' }}>
              <Badge variant="kicker">CHARTERED ACCOUNTANTS · TIRUPATI</Badge>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B241C] border border-[#B49A64]/30 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#B49A64] motion-safe:animate-pulse shrink-0" />
                <span className="text-[10px] sm:text-xs font-semibold text-[#B49A64] tracking-wider sm:tracking-widest uppercase">
                  INDEPENDENT PRACTICE • TIRUPATI
                </span>
              </div>
            </div>

            {/* Master Headline: Display Serif */}
            <div className="v8-hero-cascade space-y-1" style={{ animationDelay: '50ms' }}>
              <h1 className="font-editorial-h1 text-3xl sm:text-4xl lg:text-5xl font-serif leading-[1.12]">
                <span className="block text-[#F1EBDD]">
                  Clarity in Finance.
                </span>
                <span className="block font-editorial-hero-sub text-[#B49A64] italic mt-1 sm:mt-2 font-medium">
                  Confidence in Every Decision.
                </span>
              </h1>
            </div>

            {/* Authoritative Supporting Copy: Exactly 20 words */}
            <p className="font-editorial-body v8-hero-cascade text-[#D8D0BE] max-w-xl font-normal leading-relaxed text-sm sm:text-base border-l-2 border-[#B49A64]/40 pl-3.5 sm:pl-4" style={{ animationDelay: '100ms' }}>
              Partner-led Chartered Accountancy and statutory counsel in Tirupati, advising growth enterprises and established businesses across India.
            </p>

            {/* Hero Double-Rule Accent */}
            <ArchitecturalLines type="double-rule" variant="bronze" length="100px" className="my-2.5 opacity-60" />

            {/* Staggered Dual CTA Action Cluster: Exactly 2 CTAs */}
            <div className="v8-hero-cascade flex flex-col sm:flex-row sm:items-center flex-wrap gap-3.5 pt-1" style={{ animationDelay: '140ms' }}>
              <Button
                to="#practice-areas"
                variant="primary-bronze"
                size="md"
                className="w-full sm:w-auto text-xs sm:text-sm font-semibold justify-center py-2.5 px-6 min-h-[46px] whitespace-nowrap shadow-md inline-flex items-center motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] transition-[transform,box-shadow] duration-[180ms] ease-out motion-reduce:transition-none"
                showArrow
              >
                Explore Practice Areas
              </Button>

              <Button
                to="/contact"
                variant="secondary-outline"
                size="md"
                className="w-full sm:w-auto text-xs sm:text-sm font-semibold justify-center py-2.5 px-6 min-h-[46px] whitespace-nowrap inline-flex items-center motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] transition-[transform,background-color,border-color] duration-[180ms] ease-out motion-reduce:transition-none"
              >
                Contact the Firm
              </Button>
            </div>

            {/* Live Interactive Institutional Metric Strip */}
            <div className="v8-hero-cascade grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 pt-4 border-t border-[#B49A64]/20" style={{ animationDelay: '180ms' }}>
              <HeroMetricCard
                value={firmProfile.stats.yearsExperience}
                suffix="+"
                label="Years Rigor"
                durationMs={500}
                delayMs={0}
              />
              <HeroMetricCard
                value={firmProfile.stats.happyClientsCount}
                suffix="+"
                label="Happy Clients"
                durationMs={550}
                delayMs={45}
              />
              <HeroMetricCard
                value={firmProfile.stats.corporateAuditsCount}
                suffix="+"
                label="Corporate Audits"
                durationMs={600}
                delayMs={90}
              />
              <HeroMetricCard
                value={firmProfile.stats.serviceRadiusKm}
                suffix=" km+"
                label="Service Radius"
                durationMs={520}
                delayMs={135}
              />
            </div>

            {/* Institutional Credentials Footnote */}
            <div className="v8-hero-cascade pt-1 flex items-center gap-3 sm:gap-4 text-xs text-[#C5CDC0] flex-wrap" style={{ animationDelay: '220ms' }}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#B49A64]" />
                <span>ICAI &amp; ICMAI Dual Credentials</span>
              </span>
              <span>·</span>
              <span>100% Partner Supervised</span>
              <span>·</span>
              <span>Chambers: Bairagi Patteda, Tirupati · {firmProfile.stats.serviceRadiusLabel}</span>
            </div>

          </div>

          {/* Right 5 Columns: Double-Bezel Photographic Frame & Credential Strip */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            
            {/* Desktop Vertical Grounding Hairline Divider */}
            <div 
              className="hidden lg:block absolute -left-6 lg:-left-8 top-1/2 -translate-y-1/2 h-3/4 w-[1px] bg-[#B49A64]/30 pointer-events-none" 
              aria-hidden="true" 
            />

            {/* Ambient Orbital Sphere Frame Accent with Timeless Rotation */}
            <div
              data-continuous-motion="true"
              className="absolute -top-12 -right-12 lg:-top-14 lg:-right-14 opacity-25 hidden sm:block pointer-events-none z-0"
              aria-hidden="true"
            >
              <OrbitalSphere
                size={360}
                variant="bronze"
                animate={!isReduced}
              />
            </div>

            <div className="v8-hero-cascade w-full relative z-10" style={{ animationDelay: '200ms' }}>
              {/* Double-Bezel Architectural Photographic Frame (using rounded-2xl) */}
              <div className="rounded-2xl p-2 sm:p-2.5 bg-[#0B241C] border border-[#B49A64]/30 shadow-2xl relative overflow-hidden group hover:border-[#B49A64]/60 hover:shadow-[0_20px_50px_rgba(180,154,100,0.22)] transition-all duration-500 motion-reduce:transition-none">
                
                {/* Top Metallic Hairline */}
                <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/40 to-transparent group-hover:via-[#B49A64] transition-all duration-500" aria-hidden="true" />

                {/* Architectural Corner Brass Brackets */}
                <div className="absolute top-2 left-2 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/60 group-hover:border-[#B49A64] rounded-tl-sm pointer-events-none z-20 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <div className="absolute bottom-2 right-2 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/60 group-hover:border-[#B49A64] rounded-br-sm pointer-events-none z-20 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />

                {/* Primary Consultation Photograph */}
                <div className="relative rounded-xl overflow-hidden border border-[#B49A64]/30 bg-[#071B14] aspect-[16/9] w-full">
                  <img
                    src="/images/ai-generated/hero/hero-consultation.webp"
                    alt="Senior corporate accounting and statutory audit consultation session"
                    width="1376"
                    height="768"
                    loading="eager"
                    {...({ fetchpriority: 'high' } as any)}
                    className="w-full h-full object-cover object-center motion-safe:group-hover:scale-105 transition-transform duration-700 ease-out motion-reduce:transition-none"
                  />
                  
                  {/* Top Floating Official Practice Seal Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#071B14] border border-[#B49A64]/40 shadow-sm">
                    <img 
                      src="/brand/ka-seal-medallion.webp" 
                      alt="Kavitha & Associates Official Practice Seal" 
                      width="24"
                      height="24"
                      className="w-6 h-6 object-contain shrink-0"
                    />
                    <span className="font-editorial-meta text-[11px] font-semibold text-[#B49A64] tracking-wide">
                      Estd. Tirupati Chambers
                    </span>
                  </div>
                </div>

                {/* Compact Partner Credential Strip */}
                <div className="mt-2.5 bg-[#071B14]/95 backdrop-blur-xs rounded-xl p-3 text-white border border-[#B49A64]/30 flex items-center justify-between shadow-md motion-safe:hover:-translate-y-1 hover:border-[#B49A64] hover:shadow-[0_8px_20px_rgba(180,154,100,0.2)] transition-all duration-300 motion-reduce:transition-none cursor-default">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 motion-safe:animate-pulse shrink-0" />
                    <div className="min-w-0">
                      <p className="font-serif text-sm font-bold text-[#F1EBDD] tracking-wide leading-tight truncate">
                        {firmProfile.partner.name}
                      </p>
                      <p className="text-[11px] text-[#B49A64] truncate mt-0.5 font-medium">
                        Managing Partner · Senior Statutory Auditor
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#0B241C] text-[#B49A64] border border-[#B49A64]/40 shrink-0 ml-3 shadow-xs whitespace-nowrap">
                    AIR 49 (ICMAI)
                  </span>
                </div>

              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Infinite Gliding Statutory Disciplines Ticker (V8.2 Kinetic Horizon) */}
      <div 
        data-continuous-motion="true"
        className="w-full mt-8 sm:mt-12 pt-3.5 border-t border-[#B49A64]/20 overflow-hidden relative marquee-container select-none" 
        aria-label="Practice Disciplines Ticker"
      >
        <div className="marquee-mask relative w-full overflow-hidden">
          {/* Edge Fade Gradients for Seamless Editorial Horizon */}
          <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-r from-[#071B14] to-transparent z-10 pointer-events-none" aria-hidden="true" />
          <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-l from-[#071B14] to-transparent z-10 pointer-events-none" aria-hidden="true" />

          <div className="animate-marquee-track hover:[animation-play-state:paused] flex items-center gap-6 py-1 whitespace-nowrap text-[11px] sm:text-xs font-mono tracking-widest text-[#B49A64]/85 uppercase font-semibold">
            {repeatedTicker.map((item, idx) => (
              <span
                key={idx}
                aria-hidden={idx >= TICKER_ITEMS.length ? true : undefined}
                className="inline-flex items-center gap-4 shrink-0 hover:text-[#F1EBDD] transition-colors cursor-default"
              >
                <span>{item}</span>
                <span className="text-[#B49A64]/40 text-[9px]" aria-hidden="true">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
