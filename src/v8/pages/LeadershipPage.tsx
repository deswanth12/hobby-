import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Award, 
  Briefcase, 
  GraduationCap, 
  FileCheck2, 
  ArrowRight, 
  Home,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { SEOHead } from '../../components/SEOHead';
import { Badge } from '../components/common/Badge';
import { CrestMonogram } from '../components/common/CrestMonogram';
import { useFirmProfile } from '../adapters/backendAdapter';
import { Reveal, StaggerContainer, StaggerItem, AnimatedDivider, CountUp } from '../components/animation';

export const LeadershipPage: React.FC = () => {
  const firmProfile = useFirmProfile();
  const { contact, coPartner } = firmProfile;

  return (
    <div className="bg-[#F1EBDD] text-[#35271F] min-h-screen texture-warm-ivory page-reveal">
      <SEOHead
        title="Leadership & Credentials | Kavitha & Associates Chartered Accountants"
        description="Leadership profiles of CA Kavitha Vijay (B.Com, CA, CMA AIR 49 ICMAI) and Managing Partner Vijay at Kavitha & Associates, serving businesses across India."
        canonicalPath="/leadership"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'The Firm', path: '/about' },
          { name: 'Leadership & Credentials', path: '/leadership' },
        ]}
      />

      {/* Header Plaque */}
      <section className="bg-[#071B14] text-[#F1EBDD] pt-12 sm:pt-16 pb-16 sm:pb-20 border-b border-[#B49A64]/25 texture-architectural-lines relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <Reveal delay={60} duration={650}>
            <div>
              {/* Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#AAB4A0]">
                <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#F1EBDD] transition-colors py-1">
                  <Home className="w-3.5 h-3.5 text-[#B49A64]" />
                  <span>Home</span>
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#B49A64]/40" />
                <Link to="/about" className="hover:text-[#F1EBDD] transition-colors py-1">
                  <span>The Firm</span>
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#B49A64]/40" />
                <span className="text-[#B49A64] font-medium" aria-current="page">
                  Leadership &amp; Credentials
                </span>
              </nav>

              <div className="max-w-3xl space-y-4">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="kicker">PRACTICE LEADERSHIP</Badge>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B241C] border border-[#B49A64]/30 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-[#B49A64]" />
                    <span className="text-[10px] sm:text-xs font-semibold text-[#B49A64] tracking-wider uppercase">
                      VERIFIED STATUTORY CREDENTIALS
                    </span>
                  </div>
                </div>

                <h1 className="font-editorial-h1 text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#F1EBDD] leading-[1.15]">
                  Leadership, Audit Pedigree &amp; Professional Governance
                </h1>

                <p className="font-editorial-body text-sm sm:text-base text-[#D8D0BE] max-w-2xl leading-relaxed border-l-2 border-[#B49A64]/40 pl-4">
                  Direct partner supervision, rigorous Standards on Auditing (SAs) compliance, and institutional-grade financial counsel led by CA Kavitha Vijay.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Main Leadership Profile Surface */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Reveal delay={100} duration={650}>
          {/* Core Credentials Plaque */}
          <div className="relative overflow-hidden surface-sheen bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] p-6 sm:p-10 shadow-sm mb-12 transition-all duration-300 hover:border-[#B49A64]/60 motion-reduce:transition-none">
            <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/60 to-transparent pointer-events-none" aria-hidden="true" />
            <span className="corner-bracket corner-bracket-tl opacity-40" aria-hidden="true" />
            <span className="corner-bracket corner-bracket-tr opacity-40" aria-hidden="true" />
            <span className="corner-bracket corner-bracket-bl opacity-40" aria-hidden="true" />
            <span className="corner-bracket corner-bracket-br opacity-40" aria-hidden="true" />
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center border-b border-[#D8D0BE]/70 pb-8">
              
              {/* Left Column: Verified Executive Partner Portrait with CA India Crest Badge */}
              <div className="md:col-span-4 flex flex-col items-center justify-center">
                <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-2xl bg-[#071B14] border-2 border-[#B49A64]/60 p-2 shadow-xl overflow-hidden relative group">
                  <div className="w-full h-full rounded-xl overflow-hidden border border-[#B49A64]/40 bg-[#0B241C] relative">
                    <picture className="w-full h-full">
                      <source srcSet="/images/partner/ca-kavitha-vijay-official.webp" type="image/webp" />
                      <img
                        src="/images/partner/ca-kavitha-vijay-official.jpg"
                        alt="CA Kavitha Vijay - Managing Partner"
                        width="400"
                        height="400"
                        loading="eager"
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-editorial motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </picture>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071B14]/40 via-transparent to-transparent pointer-events-none" />
                    {/* Official CA India Crest Monogram Badge */}
                    <div className="absolute bottom-2 right-2" title="Official CA India Emblem">
                      <CrestMonogram variant="compact" size="sm" className="shadow-md border-[#B49A64]" />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#525954] mt-2.5 text-center italic font-medium">
                  CA Kavitha Vijay · Managing Partner
                </p>
              </div>

              {/* Right Column: Key Statutory Titles & Honors */}
              <div className="md:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#7E5E1E] bg-[#F1EBDD] px-3 py-1 rounded-md border border-[#D8D0BE]">
                    MANAGING PARTNER
                  </span>
                  <span className="font-mono text-xs font-bold text-[#183529] bg-emerald-100/80 px-3 py-1 rounded-md border border-emerald-300">
                    CMA ALL INDIA RANK 49 (ICMAI)
                  </span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#35271F] leading-tight">
                  CA Kavitha Vijay
                </h2>

                <p className="font-editorial-meta text-sm font-semibold text-[#7E5E1E]">
                  B.Com, Chartered Accountant (ICAI) &amp; Cost Accountant (ICMAI AIR 49)
                </p>

                <p className="font-editorial-body text-sm sm:text-base text-[#525954] leading-relaxed">
                  Practicing Chartered Accountant with extensive statutory audit and advisory experience spanning Big 4 assurance (Deloitte Haskins &amp; Sells), corporate multinational controllership (Ford Motor Company), and mid-market advisory. Specializes in statutory audits under Companies Act 2013, corporate tax litigation, GST compliance protocols, and strategic Virtual CFO retainerships.
                </p>

                {/* Direct Metrics Strip */}
                <StaggerContainer staggerMs={60} className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <StaggerItem index={0} distance={12} durationMs={450}>
                    <div className="p-3 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <span className="text-[10px] uppercase font-bold text-[#7E5E1E] block font-editorial-meta">Experience</span>
                      <CountUp value={10} suffix="+ Years" durationMs={950} className="text-sm font-bold text-[#35271F]" />
                    </div>
                  </StaggerItem>
                  <StaggerItem index={1} distance={12} durationMs={450}>
                    <div className="p-3 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <span className="text-[10px] uppercase font-bold text-[#7E5E1E] block font-editorial-meta">Audit Pedigree</span>
                      <span className="font-serif text-sm font-bold text-[#35271F]">Deloitte Big 4</span>
                    </div>
                  </StaggerItem>
                  <StaggerItem index={2} distance={12} durationMs={450}>
                    <div className="p-3 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <span className="text-[10px] uppercase font-bold text-[#7E5E1E] block font-editorial-meta">CMA Rank</span>
                      <CountUp value={49} prefix="AIR " suffix=" (ICMAI)" durationMs={950} className="text-sm font-bold text-[#35271F]" />
                    </div>
                  </StaggerItem>
                  <StaggerItem index={3} distance={12} durationMs={450}>
                    <div className="p-3 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <span className="text-[10px] uppercase font-bold text-[#7E5E1E] block font-editorial-meta">Coverage</span>
                      <span className="font-serif text-sm font-bold text-[#35271F]">Pan-India</span>
                    </div>
                  </StaggerItem>
                </StaggerContainer>

                <div className="pt-2">
                  <a
                    href={firmProfile.partner.linkedinUrl || 'https://www.linkedin.com/in/ca-kavitha-srj-770988199'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F1EBDD] hover:bg-[#E8D5B5] text-[#071B14] border border-[#D8D0BE] text-xs font-semibold transition-colors min-h-[44px]"
                  >
                    <span>Connect on LinkedIn</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#7E5E1E]" />
                  </a>
                </div>

              </div>

            </div>

            <AnimatedDivider variant="bronze" className="my-8" />

            {/* Institutional Career History & Education */}
            <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Professional Audit & Corporate History */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#B49A64]" />
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#35271F]">
                    Professional Career Record
                  </h3>
                </div>

                <StaggerContainer staggerMs={70} className="space-y-3">
                  <StaggerItem index={0} distance={14} durationMs={500}>
                    <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#D8D0BE]/70 relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-sm font-bold text-[#35271F]">Deloitte Haskins &amp; Sells</span>
                        <span className="text-[11px] font-mono text-[#7E5E1E]">Senior Audit Team</span>
                      </div>
                      <p className="font-editorial-body text-xs text-[#525954] mt-1">
                        Statutory assurance, internal controls testing (IFCoFR), and CARO reporting for major corporate entities across manufacturing and consumer sectors.
                      </p>
                    </div>
                  </StaggerItem>

                  <StaggerItem index={1} distance={14} durationMs={500}>
                    <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#D8D0BE]/70 relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-sm font-bold text-[#35271F]">Ford Motor Company</span>
                        <span className="text-[11px] font-mono text-[#7E5E1E]">Financial Controls</span>
                      </div>
                      <p className="font-editorial-body text-xs text-[#525954] mt-1">
                        Corporate accounting oversight, internal financial governance, cost optimization, and multinational controllership.
                      </p>
                    </div>
                  </StaggerItem>

                  <StaggerItem index={2} distance={14} durationMs={500}>
                    <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#D8D0BE]/70 relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-sm font-bold text-[#35271F]">Manohar Chowdhry &amp; Associates</span>
                        <span className="text-[11px] font-mono text-[#7E5E1E]">Chartered Accountants</span>
                      </div>
                      <p className="font-editorial-body text-xs text-[#525954] mt-1">
                        Direct tax compliance, transfer pricing review, appellate documentation, and bank concurrent audits.
                      </p>
                    </div>
                  </StaggerItem>
                </StaggerContainer>
              </div>

              {/* Academic & Professional Qualifications */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#B49A64]" />
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#35271F]">
                    Qualifications &amp; Honors
                  </h3>
                </div>

                <StaggerContainer staggerMs={70} className="space-y-3">
                  <StaggerItem index={0} distance={14} durationMs={500}>
                    <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#D8D0BE]/70 flex items-start gap-3 relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <Award className="w-5 h-5 text-[#B49A64] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-serif text-sm font-bold text-[#35271F] block">
                          All India Rank 49 (AIR 49) in CMA Intermediate — ICMAI
                        </span>
                        <p className="font-editorial-body text-xs text-[#525954] mt-0.5">
                          National merit rank awarded in the CMA Intermediate Examination by The Institute of Cost Accountants of India (ICMAI), demonstrating mastery of industrial cost structures and financial modeling.
                        </p>
                      </div>
                    </div>
                  </StaggerItem>

                  <StaggerItem index={1} distance={14} durationMs={500}>
                    <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#D8D0BE]/70 flex items-start gap-3 relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <ShieldCheck className="w-5 h-5 text-[#B49A64] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-serif text-sm font-bold text-[#35271F] block">
                          Chartered Accountant — ICAI
                        </span>
                        <p className="font-editorial-body text-xs text-[#525954] mt-0.5">
                          Member of The Institute of Chartered Accountants of India (ICAI). Practicing statutory auditor authorized under Section 139 of the Companies Act 2013.
                        </p>
                      </div>
                    </div>
                  </StaggerItem>

                  <StaggerItem index={2} distance={14} durationMs={500}>
                    <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#D8D0BE]/70 flex items-start gap-3 relative overflow-hidden surface-sheen card-service-ledger transition-all duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <FileCheck2 className="w-5 h-5 text-[#B49A64] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-serif text-sm font-bold text-[#35271F] block">
                          Bachelor of Commerce (B.Com)
                        </span>
                        <p className="font-editorial-body text-xs text-[#525954] mt-0.5">
                          Rigorous academic foundation in financial accounting, auditing, commercial law, and taxation.
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                </StaggerContainer>
              </div>

            </div>

            {/* Action & Consultation Strip */}
            <div className="mt-8 pt-6 border-t border-[#D8D0BE]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7E5E1E] block font-mono">
                  PRACTICE ADVISORY CONSULTATION
                </span>
                <p className="text-xs text-[#525954] mt-0.5">
                  Direct partner discussions on statutory audit scopes, corporate tax defense, or Virtual CFO retainerships.
                </p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#183529] hover:bg-[#071B14] text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-md min-h-[44px] btn-tactile group motion-reduce:transition-none"
                >
                  <span>Request Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B49A64] transition-transform motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
                </Link>
                <a
                  href={contact.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#D8D0BE] bg-[#F1EBDD] hover:bg-[#FAF7F0] text-[#35271F] text-xs font-semibold transition-colors min-h-[44px] btn-tactile motion-reduce:transition-none"
                >
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>

          </div>
        </Reveal>

        {/* Managing Partner Profile: Vijay */}
        {coPartner && (
          <Reveal delay={120} duration={650}>
            <div className="relative overflow-hidden surface-sheen bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] p-6 sm:p-10 shadow-sm mb-12 transition-all duration-300 hover:border-[#B49A64]/60 motion-reduce:transition-none">
              <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/60 to-transparent pointer-events-none" aria-hidden="true" />
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-4 flex flex-col items-center justify-center">
                  <div className="w-48 h-56 sm:w-56 sm:h-64 rounded-2xl bg-[#071B14] border-2 border-[#B49A64]/60 p-2 shadow-xl overflow-hidden relative group">
                    <div className="w-full h-full rounded-xl overflow-hidden border border-[#B49A64]/40 bg-[#0B241C] relative">
                      <img
                        src={coPartner.image}
                        alt={`${coPartner.name} - ${coPartner.role}`}
                        width="400"
                        height="480"
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-editorial motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[#525954] mt-2.5 text-center italic font-medium">
                    {coPartner.name} · {coPartner.role}
                  </p>
                </div>

                <div className="md:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#7E5E1E] bg-[#F1EBDD] px-3 py-1 rounded-md border border-[#D8D0BE] uppercase">
                      {coPartner.role}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#183529] bg-emerald-100/80 px-3 py-1 rounded-md border border-emerald-300">
                      OPERATIONS &amp; SCALABILITY
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#35271F] leading-tight">
                    {coPartner.name}
                  </h2>
                  <p className="font-editorial-meta text-sm font-semibold text-[#7E5E1E]">
                    {coPartner.designation}
                  </p>
                  <p className="font-editorial-body text-sm sm:text-base text-[#525954] leading-relaxed">
                    {coPartner.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {coPartner.focusAreas.map((area) => (
                      <div key={area} className="p-3 rounded-xl bg-[#F1EBDD] border border-[#D8D0BE] text-xs font-semibold text-[#183529]">
                        {area}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        {/* Team Collaboration & Business Scalability Visual Showcase */}
        <Reveal delay={140} duration={650}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] p-5 shadow-xs space-y-3 overflow-hidden">
              <div className="rounded-xl overflow-hidden border border-[#D8D0BE] aspect-[16/9] bg-[#071B14]">
                <img
                  src="/images/ai-generated/hero/hero-consultation.webp"
                  alt="Kavitha and Associates multi-disciplinary audit and tax advisory team"
                  width="800"
                  height="450"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#7E5E1E]">
                  DEDICATED PRACTICE TEAM
                </span>
                <h3 className="font-serif text-lg font-bold text-[#071B14] mt-0.5">
                  Multi-Disciplinary Audit &amp; Tax Desk
                </h3>
                <p className="font-editorial-body text-xs text-[#525954] leading-relaxed mt-1">
                  Coordinated teams supporting corporate compliance, statutory audits, tax litigation prep, and monthly financial reporting across India.
                </p>
              </div>
            </div>

            <div className="bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] p-5 shadow-xs space-y-3 overflow-hidden">
              <div className="rounded-xl overflow-hidden border border-[#D8D0BE] aspect-[16/9] bg-[#071B14]">
                <img
                  src="/images/illustrations/business-scalability.svg"
                  alt="Architectural illustration showing structured business scalability and financial growth"
                  width="800"
                  height="450"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#7E5E1E]">
                  ENTERPRISE SCALABILITY
                </span>
                <h3 className="font-serif text-lg font-bold text-[#071B14] mt-0.5">
                  Built for Sustainable Business Scale
                </h3>
                <p className="font-editorial-body text-xs text-[#525954] leading-relaxed mt-1">
                  Financial governance systems, internal controls, and CMA modeling designed to support businesses scaling across stages and regions.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

      </main>
    </div>
  );
};

export default LeadershipPage;
