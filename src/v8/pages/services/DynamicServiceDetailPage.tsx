import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { 
  Briefcase, 
  ShieldCheck, 
  FileText, 
  LineChart, 
  Building2, 
  Landmark, 
  CheckCircle2, 
  ArrowLeft,
  ChevronRight,
  Home,
  TrendingUp,
  Compass
} from 'lucide-react';
import { getServiceBySlug, getPublishedFaqs } from '../../adapters/contentAdapter';
import { useFirmProfile } from '../../adapters/backendAdapter';
import { adminStorage } from '../../../services/adminStorage';
import { SEOHead } from '../../../components/SEOHead';
import { NotFoundPage } from '../NotFoundPage';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Accordion, AccordionItem } from '../../components/common/Accordion';
import { CorridorConversionPlaque } from '../../components/common/CorridorConversionPlaque';
import { StatutoryChecklistModal } from '../../components/common/StatutoryChecklistModal';
import { DotGrid, ArchitecturalLines, DecorativeLayer } from '../../components/decorative';
import { Reveal } from '../../components/animation';

const CANONICAL_MAP: Record<string, string> = {
  'audit-assurance': '/services/audit-assurance',
  'income-tax-consultant-tirupati': '/services/income-tax-consultant-tirupati',
  'income-tax': '/services/income-tax-consultant-tirupati',
  'gst-consultant-tirupati': '/services/gst-consultant-tirupati',
  'gst': '/services/gst-consultant-tirupati',
  'company-registration-tirupati': '/services/company-registration-tirupati',
  'corporate-business': '/services/company-registration-tirupati',
  'virtual-cfo-tirupati': '/services/virtual-cfo-tirupati',
  'advisory-consulting': '/services/virtual-cfo-tirupati',
  'rera-consultant-tirupati': '/services/rera-consultant-tirupati',
  'rera-compliance': '/services/rera-consultant-tirupati',
};

const getServiceIcon = (name?: string) => {
  switch (name?.toLowerCase()) {
    case 'shieldcheck':
    case 'shield':
      return <ShieldCheck className="w-8 h-8 text-[#B49A64]" />;
    case 'filetext':
    case 'tax':
      return <FileText className="w-8 h-8 text-[#B49A64]" />;
    case 'linechart':
    case 'cfo':
      return <LineChart className="w-8 h-8 text-[#B49A64]" />;
    case 'building2':
    case 'corporate':
      return <Building2 className="w-8 h-8 text-[#B49A64]" />;
    case 'landmark':
    case 'rera':
      return <Landmark className="w-8 h-8 text-[#B49A64]" />;
    case 'trendingup':
    case 'finance':
      return <TrendingUp className="w-8 h-8 text-[#B49A64]" />;
    case 'compass':
    case 'strategic':
      return <Compass className="w-8 h-8 text-[#B49A64]" />;
    default:
      return <Briefcase className="w-8 h-8 text-[#B49A64]" />;
  }
};

export const DynamicServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const firmProfile = useFirmProfile();
  const cleanSlug = (slug || '').toLowerCase().trim();
  const [checklistOpen, setChecklistOpen] = useState(false);

  // 1. Canonical corridors redirection
  if (CANONICAL_MAP[cleanSlug]) {
    return <Navigate to={CANONICAL_MAP[cleanSlug]} replace />;
  }

  // 2. Slug renaming redirection from admin overrides
  const overrides = typeof window !== 'undefined' ? adminStorage.getContentOverrides() : null;
  if (overrides?.slugRedirects && overrides.slugRedirects[cleanSlug]) {
    const targetSlug = overrides.slugRedirects[cleanSlug];
    return <Navigate to={`/services/${targetSlug}`} replace />;
  }

  // 3. Draft & Deletion Quarantine
  const isDeleted = (overrides?.deletedServices || []).some(s => s.id.toLowerCase() === cleanSlug);
  const rawService = overrides?.services?.[cleanSlug];
  const isDraft = rawService?.status === 'draft';
  const service = getServiceBySlug(cleanSlug);

  if (!service || isDeleted || isDraft) {
    return <NotFoundPage />;
  }

  // Related FAQs
  const relatedFaqs = getPublishedFaqs(service.id);
  const faqItems: AccordionItem[] = relatedFaqs.map(f => ({
    id: f.id,
    title: f.question,
    content: <p>{f.answer}</p>
  }));

  const pageTitle = rawService?.seo?.metaTitle || `${service.title} in Tirupati | CA Kavitha & Associates`;
  const pageDescription = rawService?.seo?.metaDescription || service.shortDescription || `Professional ${service.title} services in Tirupati by Kavitha & Associates.`;

  const serviceSchemas: Record<string, any>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: service.title,
      description: service.shortDescription,
      url: `https://kavithaassociates.com/services/${service.id}`,
      provider: {
        '@type': 'AccountingService',
        name: firmProfile.name,
        telephone: firmProfile.contact.primaryPhone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: firmProfile.contact.streetAddress,
          addressLocality: firmProfile.contact.locality,
          addressRegion: 'Andhra Pradesh',
          postalCode: firmProfile.contact.postalCode,
          addressCountry: 'IN',
        },
      },
      areaServed: ['Tirupati', 'Sri City', 'Renigunta', 'Chittoor', 'Nellore', 'Andhra Pradesh', 'India'],
    },
  ];

  if (relatedFaqs && relatedFaqs.length > 0) {
    serviceSchemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: relatedFaqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return (
    <div className="bg-[#F1EBDD] text-[#35271F] min-h-screen page-reveal">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        canonicalPath={`/services/${service.id}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
          { name: service.title, path: `/services/${service.id}` }
        ]}
        jsonLd={serviceSchemas}
      />

      {/* Header Banner */}
      <section className="bg-[#071B14] text-[#F1EBDD] py-12 sm:py-16 md:py-20 border-b border-[#B49A64]/30 relative overflow-hidden texture-architectural-lines">
        <DecorativeLayer>
          <DotGrid
            variant="bronze"
            width={240}
            height={240}
            className="absolute -top-8 -right-8 opacity-15 hidden md:block"
          />
        </DecorativeLayer>
        <div
          data-continuous-motion="true"
          className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#B49A64]/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow motion-reduce:animate-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#AAB4A0] v8-hero-cascade" style={{ animationDelay: '0ms' }}>
            <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#F1EBDD] transition-colors min-h-[44px]">
              <Home className="w-3.5 h-3.5 text-[#B49A64]" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#B49A64]/50" />
            <Link to="/services" className="hover:text-[#F1EBDD] transition-colors min-h-[44px] inline-flex items-center">
              <span>Services</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#B49A64]/50" />
            <span className="text-[#B49A64] font-semibold">{service.title}</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-2.5 flex-wrap v8-hero-cascade" style={{ animationDelay: '80ms' }}>
              <Badge variant="kicker">STATUTORY PRACTICE AREA</Badge>
              {service.statutoryFramework && (
                <span className="font-mono text-xs text-[#B49A64] bg-[#0B241C] px-3 py-1 rounded-full border border-[#B49A64]/30">
                  {service.statutoryFramework}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 v8-hero-cascade" style={{ animationDelay: '140ms' }}>
              <div className="w-14 h-14 rounded-2xl bg-[#183529] border border-[#B49A64]/40 flex items-center justify-center shrink-0 shadow-xs">
                {getServiceIcon(service.iconName)}
              </div>
              <h1 className="font-editorial-h1 text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#F1EBDD]">
                {service.title}
              </h1>
            </div>

            <p className="font-editorial-body text-sm sm:text-base text-[#F1EBDD]/80 leading-relaxed v8-hero-cascade" style={{ animationDelay: '200ms' }}>
              {service.fullDescription || service.shortDescription}
            </p>
            <ArchitecturalLines type="double-rule" variant="bronze" length="100px" className="my-2 opacity-60" />

            <div className="pt-2 flex flex-wrap items-center gap-3 v8-hero-cascade" style={{ animationDelay: '260ms' }}>
              <Button to="/contact" variant="primary" size="md" dualArrow>
                Consult on this Practice Area
              </Button>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#D8D0BE]/40 text-xs font-semibold text-[#F1EBDD] hover:bg-white/10 transition-colors btn-tactile motion-reduce:transition-none min-h-[44px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Practice Areas</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <section className="py-12 sm:py-16 md:py-20 texture-warm-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left 8 Columns: Deliverables & Scenarios */}
            <div className="lg:col-span-8 space-y-10">
              
              {/* Engagement Deliverables */}
              {service.services && service.services.length > 0 && (
                <Reveal direction="left" delay={60} duration={650}>
                  <div className="bg-[#FAF7F0] p-6 sm:p-8 rounded-2xl border border-[#D8D0BE] shadow-xs space-y-4 surface-sheen card-service-ledger relative overflow-hidden group">
                    <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <div className="border-b border-[#D8D0BE] pb-3 relative z-10">
                      <h2 className="font-serif text-lg font-bold text-[#183529]">
                        Statutory Scope &amp; Engagements Included ({service.services.length} Areas)
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
                      {service.services.map((item, i) => (
                        <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFFFFF] border border-[#D8D0BE]/70 hover:border-[#B49A64]/45 transition-colors motion-reduce:transition-none">
                          <CheckCircle2 className="w-4 h-4 text-[#183529] shrink-0 mt-0.5" />
                          <span className="text-xs text-[#35271F] font-medium leading-relaxed">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}

              {/* Common Scenarios */}
              {service.typicalScenarios && service.typicalScenarios.length > 0 && (
                <Reveal direction="left" delay={100} duration={650}>
                  <div className="bg-[#FAF7F0] p-6 sm:p-8 rounded-2xl border border-[#D8D0BE] shadow-xs space-y-4 surface-sheen card-service-ledger relative overflow-hidden group">
                    <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <h3 className="font-serif text-base font-bold text-[#183529] uppercase tracking-wider relative z-10">
                      Common Practice Triggers &amp; Client Scenarios
                    </h3>
                    <ul className="space-y-2 relative z-10">
                      {service.typicalScenarios.map((scen, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2.5 text-xs text-[#525954] leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0 mt-1.5" />
                          <span>{scen}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}

              {/* Associated FAQs */}
              {faqItems.length > 0 && (
                <Reveal delay={80} duration={650}>
                  <div className="space-y-4">
                    <h3 className="font-serif text-lg font-bold text-[#183529]">
                      Frequently Asked Questions Regarding {service.title}
                    </h3>
                    <Accordion items={faqItems} />
                  </div>
                </Reveal>
              )}

              {/* Direct Partner Consultation & Statutory Plaque */}
              <Reveal delay={80} duration={650}>
                <CorridorConversionPlaque 
                  serviceTitle={service.title}
                  disciplineCode={service.id.toUpperCase().slice(0, 7)}
                  onOpenChecklist={() => setChecklistOpen(true)}
                />
              </Reveal>

              <StatutoryChecklistModal
                isOpen={checklistOpen}
                onClose={() => setChecklistOpen(false)}
                defaultTab={cleanSlug.includes('gst') ? 'gst' : cleanSlug.includes('company') || cleanSlug.includes('corporate') ? 'incorporation' : 'tax'}
              />
            </div>

            {/* Right 4 Columns: Metadata Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <Reveal direction="right" delay={100} duration={650}>
                <div className="space-y-6">
                  <div className="bg-[#FAF7F0] p-6 rounded-2xl border border-[#D8D0BE] shadow-xs space-y-4 surface-sheen card-service-ledger relative overflow-hidden group">
                    <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <span className="font-mono text-xs font-bold text-[#7E5E1E] uppercase tracking-wider block relative z-10">
                      PRACTICE DOSSIER
                    </span>

                    <div className="space-y-3 text-xs relative z-10">
                      {service.statutoryFramework && (
                        <div>
                          <strong className="block text-[#183529] font-semibold mb-0.5">Statutory Framework:</strong>
                          <span className="text-[#525954]">{service.statutoryFramework}</span>
                        </div>
                      )}

                      {service.targetClients && (
                        <div className="pt-2 border-t border-[#D8D0BE]/60">
                          <strong className="block text-[#183529] font-semibold mb-0.5">Target Entities:</strong>
                          <span className="text-[#525954]">{service.targetClients}</span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-[#D8D0BE]/60">
                        <strong className="block text-[#183529] font-semibold mb-0.5">Supervising Partner:</strong>
                        <span className="text-[#35271F] font-medium">CA Kavitha Vijay (B.Com, CA, CMA AIR 49 ICMAI)</span>
                      </div>

                      <div className="pt-2 border-t border-[#D8D0BE]/60">
                        <strong className="block text-[#183529] font-semibold mb-0.5">Jurisdiction:</strong>
                        <span className="text-[#525954]">Tirupati Chambers &amp; Pan-India Filings</span>
                      </div>
                    </div>

                    <div className="pt-2 relative z-10">
                      <Button to="/contact" variant="primary" size="sm" className="w-full">
                        Schedule Advisory Session
                      </Button>
                    </div>
                  </div>

                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#D8D0BE] shadow-xs space-y-3 text-xs surface-sheen card-service-ledger relative overflow-hidden group">
                    <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                    <span className="font-serif text-sm font-bold text-[#183529] block relative z-10">
                      Need Comprehensive Retainer Advisory?
                    </span>
                    <p className="text-[#525954] leading-relaxed relative z-10">
                      Combine this service with our Virtual CFO controllership and annual compliance retainers.
                    </p>
                    <Link
                      to="/services/virtual-cfo-tirupati"
                      className="text-[#183529] hover:text-[#071B14] font-semibold inline-flex items-center gap-1 min-h-[44px] relative z-10 group/link"
                    >
                      <span>Explore Virtual CFO Retainers</span>
                      <span className="motion-safe:group-hover/link:translate-x-0.5 transition-transform motion-reduce:transition-none">&rarr;</span>
                    </Link>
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

export default DynamicServiceDetailPage;
