import React from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Phone,
  MessageSquare,
  Home,
  ChevronRight
} from 'lucide-react';
import { SEOHead } from '../../components/SEOHead';
import { LeadershipProfile } from '../components/about/LeadershipProfile';
import { ArchitecturalFrame } from '../components/common/ArchitecturalFrame';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useFirmProfile } from '../adapters/backendAdapter';
import { DotGrid, ArchitecturalLines, DecorativeLayer } from '../components/decorative';
import { Reveal, CountUp } from '../components/animation';

export const AboutPage: React.FC = () => {
  const firmProfile = useFirmProfile();
  const { contact, stats } = firmProfile;

  return (
    <div className="bg-[#F1EBDD] text-[#071B14] min-h-screen page-reveal">
      <SEOHead
        title="About the Firm & Leadership | Kavitha & Associates Chartered Accountants"
        description="Learn about Kavitha & Associates, led by CA Kavitha Vijay (B.Com, CA, CMA AIR 49 ICMAI) and Managing Partner Vijay. 10+ years of statutory audit, taxation, and financial governance across India."
        canonicalPath="/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About the Firm', path: '/about' },
        ]}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            '@id': 'https://kavithaassociates.com/about#webpage',
            url: 'https://kavithaassociates.com/about',
            name: 'About the Firm & Leadership | Kavitha & Associates',
            isPartOf: {
              '@type': 'WebSite',
              '@id': 'https://kavithaassociates.com/#website',
              name: 'Kavitha & Associates',
              url: 'https://kavithaassociates.com/',
            },
            mainEntity: {
              '@type': 'AccountingService',
              name: 'Kavitha & Associates',
              legalName: 'Kavitha & Associates Chartered Accountants',
              description: 'Independent Chartered Accountancy practice in Tirupati providing statutory audit, direct tax litigation, GST advisory, and corporate financial governance.',
              telephone: '+917989453906',
              email: 'cakavithasrj@gmail.com',
              address: {
                '@type': 'PostalAddress',
                streetAddress: '19-12-46, 1st Floor, Near Bairagipetteda Arch, Bairagi Patteda',
                addressLocality: 'Tirupati',
                addressRegion: 'Andhra Pradesh',
                postalCode: '517501',
                addressCountry: 'IN',
              },
              founder: {
                '@type': 'Person',
                name: 'CA Kavitha Vijay',
                jobTitle: 'Practicing Chartered Accountant & Senior Partner',
                honorificPrefix: 'CA',
                description: 'B.Com, CA, CMA (AIR 49, The Institute of Cost Accountants of India - ICMAI)',
                sameAs: ['https://www.linkedin.com/in/ca-kavitha-srj-770988199'],
              },
            },
          },
        ]}
      />

      {/* ---------------------------------------------------------------------
          Section 1: Architectural Hero Banner
          --------------------------------------------------------------------- */}
      <section className="bg-[#071B14] text-[#F1EBDD] pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-20 border-b border-[#B49A64]/25 texture-architectural-lines relative overflow-hidden">
        {/* Precision Dot Grid Accent */}
        <div className="absolute top-6 left-6 pointer-events-none hidden lg:block opacity-30" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            {[0, 16, 32].map((x) =>
              [0, 16, 32].map((y) => (
                <circle key={`${x}-${y}`} cx={x + 4} cy={y + 4} r="1.5" fill="#B49A64" />
              ))
            )}
          </svg>
        </div>

        {/* About Page Ambient Decorative Layer */}
        <DecorativeLayer>
          <DotGrid
            variant="bronze"
            width={240}
            height={240}
            className="absolute -bottom-10 -left-10 opacity-15 hidden md:block"
          />
        </DecorativeLayer>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal delay={60} duration={650}>
            <div className="max-w-3xl space-y-4">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#AAB4A0] font-editorial-meta">
                <Link to="/" className="hover:text-[#F1EBDD] transition-colors flex items-center gap-1 min-h-[44px] sm:min-h-0">
                  <Home className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Home</span>
                </Link>
                <ChevronRight className="w-3 h-3 text-[#B49A64]" aria-hidden="true" />
                <span className="text-[#F1EBDD] font-semibold">About the Firm</span>
              </nav>

              <div className="flex items-center gap-2.5 flex-wrap">
                <Badge variant="kicker">ABOUT THE FIRM</Badge>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B241C] border border-[#B49A64]/30 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-[#B49A64]" />
                  <span className="text-[10px] sm:text-xs font-semibold text-[#B49A64] tracking-wider uppercase">
                    PRACTICE FOUNDED ON STATUTORY RIGOUR
                  </span>
                </div>
              </div>

              <h1 className="font-editorial-h1 text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#F1EBDD] leading-[1.15]">
                Chambers Background &amp; Institutional Heritage
              </h1>

              <p className="font-editorial-body text-sm sm:text-base text-[#D8D0BE] leading-relaxed border-l-2 border-[#B49A64]/50 pl-4">
                Kavitha &amp; Associates is an independent Chartered Accountancy practice led by CA Kavitha Vijay and Managing Partner Vijay. Drawing upon over a decade of verified corporate audit and cost controllership experience, our practice provides partner-supervised statutory auditing, taxation compliance, and financial advisory services to enterprises and emerging businesses across India.
              </p>

              {/* About Double-Rule Accent */}
              <ArchitecturalLines type="double-rule" variant="bronze" length="100px" className="my-3.5 opacity-60" />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  to="/contact"
                  variant="primary-bronze"
                  size="md"
                  showArrow
                  className="min-h-[44px]"
                >
                  Schedule Consultation
                </Button>
                <Button
                  to="/leadership"
                  variant="secondary-outline"
                  size="md"
                  className="min-h-[44px] bg-transparent text-[#F1EBDD] border-[#B49A64]/50 hover:bg-[#183529]"
                >
                  Meet Senior Leadership
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------------
          Section 2: Firm Story & Institutional Ethos
          --------------------------------------------------------------------- */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F1EBDD] border-b border-[#D8D0BE] texture-warm-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left 7 cols: Editorial Story */}
            <div className="lg:col-span-7 space-y-5">
              <Reveal direction="left" delay={60} duration={650}>
                <div className="space-y-5">
                  <span className="text-xs font-semibold text-[#7E5E1E] font-mono uppercase tracking-wider block">
                    PRACTICE PHILOSOPHY &amp; ETHOS
                  </span>
                  <h2 className="font-editorial-h2 text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#071B14] leading-tight">
                    A Decade of Professional Governance &amp; Statutory Precision
                  </h2>

                  <p className="font-editorial-body text-sm text-[#35271F] leading-relaxed">
                    Kavitha &amp; Associates delivers partner-supervised statutory audits, taxation, and financial governance for businesses across India—combining Big 4 (Deloitte) and corporate controllership (Ford Motor Company) experience with Senior Partner CA Kavitha Vijay&apos;s dual credentials as a Chartered Accountant (ICAI) and Cost &amp; Management Accountant with All India Rank 49 (AIR 49, The Institute of Cost Accountants of India — ICMAI).
                  </p>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D8D0BE] shadow-xs relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div className="flex items-center gap-2 text-[#183529] font-serif font-bold text-sm mb-1">
                        <CheckCircle2 className="w-4 h-4 text-[#7E5E1E]" />
                        <span>Pure Advisory Independence</span>
                      </div>
                      <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                        Operating strictly under the ICAI Code of Ethics on an informational pull model, with zero commercial commissions or third-party conflicts.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D8D0BE] shadow-xs relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div className="flex items-center gap-2 text-[#183529] font-serif font-bold text-sm mb-1">
                        <CheckCircle2 className="w-4 h-4 text-[#7E5E1E]" />
                        <span>Cross-Border Audit Pedigree</span>
                      </div>
                      <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                        Senior leadership experience encompassing Deloitte Big 4 statutory audits and Ford Motor Company multinational internal controls.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right 5 cols: Architectural Plaque */}
            <div className="lg:col-span-5">
              <Reveal direction="right" delay={120} duration={650}>
                <ArchitecturalFrame variant="ivory" className="relative overflow-hidden surface-sheen shadow-editorial transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-[#B49A64] motion-reduce:transition-none">
                  <div className="space-y-6">
                    <div className="border-b border-[#D8D0BE] pb-4">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#7E5E1E] bg-[#F1EBDD] px-2.5 py-1 rounded-md border border-[#D8D0BE] shadow-2xs">
                          INSTITUTIONAL METRICS
                        </span>
                        <span className="text-[10px] font-mono text-[#525954] uppercase tracking-wider">
                          Verified Practice Standards
                        </span>
                      </div>
                      <h3 className="font-editorial-h3 text-xl font-bold font-serif text-[#071B14] mt-1">
                        Practice Standards at a Glance
                      </h3>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-2.5 pb-4 border-b border-[#D8D0BE]">
                        <div className="p-2.5 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] text-center">
                          <CountUp value={stats.happyClientsCount} suffix="+" durationMs={950} className="text-lg font-bold text-[#071B14] block" />
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#7E5E1E] font-semibold">Happy Clients</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] text-center">
                          <CountUp value={stats.corporateAuditsCount} suffix="+" durationMs={950} className="text-lg font-bold text-[#071B14] block" />
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#7E5E1E] font-semibold">Audits</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] text-center">
                          <CountUp value={stats.industriesCount} suffix="+" durationMs={950} className="text-lg font-bold text-[#071B14] block" />
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#7E5E1E] font-semibold">Industries</span>
                        </div>
                      </div>

                      <div className="flex items-start justify-between border-b border-[#D8D0BE]/60 pb-3">
                        <div>
                          <strong className="block font-serif text-sm text-[#071B14]">Partner Career Experience</strong>
                          <span className="text-xs text-[#525954]">Big 4 &amp; Corporate Controllership</span>
                        </div>
                        <CountUp value={stats.yearsExperience} suffix="+ Years" durationMs={950} className="text-base font-bold text-[#183529]" />
                      </div>

                      <div className="flex items-start justify-between border-b border-[#D8D0BE]/60 pb-3">
                        <div>
                          <strong className="block font-serif text-sm text-[#071B14]">Engagement Supervision</strong>
                          <span className="text-xs text-[#525954]">Direct Partner Leadership on All Mandates</span>
                        </div>
                        <span className="font-serif text-base font-bold text-[#183529]">Partner-Led</span>
                      </div>

                      <div className="flex items-start justify-between border-b border-[#D8D0BE]/60 pb-3">
                        <div>
                          <strong className="block font-serif text-sm text-[#071B14]">ICMAI Standing</strong>
                          <span className="text-xs text-[#525954]">The Institute of Cost Accountants of India</span>
                        </div>
                        <CountUp value={49} prefix="AIR " durationMs={950} className="text-base font-bold text-[#7E5E1E]" />
                      </div>

                      <div className="flex items-start justify-between">
                        <div>
                          <strong className="block font-serif text-sm text-[#071B14]">Confidentiality Standard</strong>
                          <span className="text-xs text-[#525954]">Statutory Non-Disclosure &amp; ICAI Code of Ethics</span>
                        </div>
                        <span className="font-serif text-base font-bold text-[#183529]">Governed</span>
                      </div>
                    </div>
                  </div>
                </ArchitecturalFrame>
              </Reveal>
            </div>

          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------------
          Section 3: Leadership Dossier (CA Kavitha Vijay & Vijay)
          --------------------------------------------------------------------- */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#FAF7F0] border-b border-[#D8D0BE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal delay={60} duration={650}>
            <div className="mb-8">
              <span className="text-xs font-semibold text-[#7E5E1E] font-mono uppercase tracking-wider block mb-1">
                SENIOR LEADERSHIP
              </span>
              <h2 className="font-editorial-h2 text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#071B14]">
                Leadership Profile &amp; Verified Credentials
              </h2>
            </div>
          </Reveal>

          {/* Embedded Leadership Profile Component */}
          <Reveal delay={120} duration={650}>
            <LeadershipProfile />
          </Reveal>

          {/* Practice Team & Business Scalability Visual Showcase */}
          <Reveal delay={140} duration={650}>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] p-5 shadow-xs space-y-3">
                <div className="rounded-xl overflow-hidden border border-[#D8D0BE] aspect-[16/9] bg-[#071B14]">
                  <img
                    src="/images/ai-generated/hero/hero-consultation.webp"
                    alt="Practice advisory and statutory audit team collaborating on enterprise governance"
                    width="800"
                    height="450"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#7E5E1E]">
                    OUR TEAM IN ACTION
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#071B14] mt-0.5">
                    Structured Audit &amp; Advisory Practice Team
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed mt-1">
                    Dedicated professionals covering statutory filings, GST reconciliations, corporate law governance, and continuous client review across India.
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] p-5 shadow-xs space-y-3">
                <div className="rounded-xl overflow-hidden border border-[#D8D0BE] aspect-[16/9] bg-[#071B14]">
                  <img
                    src="/images/illustrations/business-scalability.svg"
                    alt="Architectural editorial illustration showing scalable business financial architecture"
                    width="800"
                    height="450"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#7E5E1E]">
                    GROWTH ARCHITECTURE
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#071B14] mt-0.5">
                    Business Scalability &amp; Financial Governance
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed mt-1">
                    Robust chart-of-accounts engineering, internal controls, and compliance discipline built to scale cleanly as enterprise complexity grows.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------------
          Section 4: Chambers Coordinates & Consultation CTA
          --------------------------------------------------------------------- */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#071B14] text-[#F1EBDD] border-b border-[#B49A64]/20 relative overflow-hidden texture-architectural-lines">
        {/* About Page Ambient Decorative Layer */}
        <DecorativeLayer>
          <DotGrid
            variant="bronze"
            width={240}
            height={240}
            className="absolute -bottom-10 -left-10 opacity-15 hidden md:block"
          />
        </DecorativeLayer>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            
            <div className="lg:col-span-8 space-y-4">
              <Reveal direction="left" delay={60} duration={650}>
                <div className="space-y-4">
                  <span className="text-xs font-semibold text-[#B49A64] font-mono uppercase tracking-wider block">
                    CHAMBERS INTAKE &amp; ENGAGEMENT
                  </span>
                  <h2 className="font-editorial-h2 text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#F1EBDD]">
                    Consult Our Partner-Led Chambers
                  </h2>
                  <p className="font-editorial-body text-xs sm:text-sm text-[#D8D0BE] max-w-2xl leading-relaxed">
                    Whether you require partner-supervised statutory audit certification, corporate tax restructuring, or proactive response to a regulatory notice, our Tirupati chambers and Pan-India advisory desk are at your service.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Button
                      to="/contact"
                      variant="primary-bronze"
                      size="md"
                      showArrow
                      className="min-h-[44px]"
                    >
                      Schedule Formal Consultation
                    </Button>

                    <a
                      href={`tel:${contact.primaryPhoneClean}`}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#183529] text-[#F1EBDD] hover:bg-[#294B39] font-semibold text-xs border border-[#B49A64]/30 btn-tactile"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#B49A64]" />
                      <span>Call Chambers: {contact.primaryPhone}</span>
                    </a>

                    <a
                      href={contact.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B241C] text-[#B49A64] hover:bg-[#183529] font-semibold text-xs border border-[#B49A64]/40 btn-tactile"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#B49A64]" />
                      <span>Connect on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-4">
              <Reveal direction="right" delay={120} duration={650}>
                <div className="p-6 rounded-2xl bg-[#0B241C] border border-[#B49A64]/30 space-y-3 relative overflow-hidden surface-sheen group transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-[#B49A64] motion-reduce:transition-none">
                  <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/40 to-transparent group-hover:via-[#B49A64] transition-all duration-500 motion-reduce:transition-none" aria-hidden="true" />
                  <span className="text-[10px] uppercase font-bold text-[#B49A64] tracking-wider block font-mono">
                    PHYSICAL CHAMBERS
                  </span>
                  <p className="text-xs text-[#F1EBDD] font-medium leading-relaxed">
                    19-12-46, 1st Floor, Near Bairagipetteda Arch, Bairagi Patteda, Tirupati, Andhra Pradesh 517501
                  </p>
                  <div className="pt-2 text-[11px] text-[#AAB4A0] border-t border-[#B49A64]/20 space-y-1">
                    <p>Monday – Sunday: Open 24 Hours</p>
                    <p className="text-[#B49A64] font-medium">Direct Consultation &amp; Urgent Scrutiny Support</p>
                  </div>
                </div>
              </Reveal>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
