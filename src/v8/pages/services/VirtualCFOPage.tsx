import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  LineChart, 
  ArrowRight, 
  CheckCircle2, 
  Phone, 
  Coins,
  BarChart3,
  Award,
  ChevronRight,
  Home,
  MessageSquare,
  CheckSquare
} from 'lucide-react';
import { FIRM_DATA } from '../../../data/firmData';
import { SEOHead } from '../../../components/SEOHead';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Accordion, AccordionItem } from '../../components/common/Accordion';
import { StatutoryChecklistModal } from '../../components/common/StatutoryChecklistModal';
import { KnowledgeBankCard } from '../../components/common/KnowledgeBankCard';
import { VirtualCFOReadinessTool } from '../../components/tools/VirtualCFOReadinessTool';
import { getRouteWhatsAppUrl } from '../../adapters/backendAdapter';
import { DotGrid, ArchitecturalLines, DecorativeLayer } from '../../components/decorative';
import { Reveal, StaggerContainer, StaggerItem, AnimatedDivider } from '../../components/animation';

export const VirtualCFOPage: React.FC = () => {
  const firm = FIRM_DATA;
  const [checklistOpen, setChecklistOpen] = useState(false);

  const cfoStreams = [
    {
      id: 'bank-cma',
      title: 'Bank Loan CMA Reports & Project Financing',
      statute: 'Tandon & Chore Committee Credit Appraisal Norms',
      scope: 'Comprehensive Credit Monitoring Arrangement (CMA) data preparation for MSME working capital limits (Cash Credit / Overdraft) and Term Loans. Projected balance sheets, operating statements, MPBF (Maximum Permissible Bank Finance) calculations, DSCR ratios, and sensitivity analysis.',
      deliverable: 'Multi-Year Detailed CMA Data Pack, Bank Project Report & CA Certification for Loan Sanctions',
      threshold: 'Growing MSMEs, Manufacturers & Contractors Seeking Working Capital from ₹25 Lakhs to ₹50 Crores',
      documents: ['Audited Financial Statements for past 3 years', 'Provisional Financials for current Financial Year', 'Projected Sales and Expense Estimates for next 3-5 years', 'Sanction Letters of Existing Bank Facilities']
    },
    {
      id: 'cost-governance',
      title: 'Cost Accounting, Unit Costing & Margin Control',
      statute: 'ICMAI Cost Accounting Standards (CAS)',
      scope: 'Led by CA Kavitha Vijay (All India Rank 49 in ICMAI). Identification of operational cost leakage, standard costing, variance analysis, bill of materials (BOM) cost verification, product-wise profitability analysis, and break-even modeling.',
      deliverable: 'Executive Cost Audit Report, Margin Leakage Matrix & Departmental Variance Dashboards',
      threshold: 'Manufacturers, Process Industries, Logistics & Multi-Branch Retailers in Tirupati & Sri City',
      documents: ['Raw Material Purchase Ledgers & Consumption Records', 'Direct Labor Payroll and Overhead Allocation Schedules', 'Production Volume Reports and Scrap Loss Registers', 'Standard Selling Price vs Actual Realization Data']
    },
    {
      id: 'cash-flow',
      title: 'Working Capital & Cash Flow Forecasting',
      statute: 'Cash Management & Liquidity Governance Frameworks',
      scope: 'Rolling 13-week cash flow projections, accounts receivable aging analysis, debtor collection cycle optimization, inventory turnover acceleration, and supplier credit negotiation strategies.',
      deliverable: 'Weekly Rolling Cash Flow Model, Debtor Recovery Scorecard & Liquidity Health Matrix',
      threshold: 'Enterprises Experiencing Rapid Growth, Seasonal Cash Dips, or Lengthening Credit Cycles',
      documents: ['Bank Account Statements and CC Limit Utilization Statements', 'Accounts Receivable (Debtors) Aging Ledger', 'Accounts Payable (Creditors) Maturity Schedule', 'Projected Capital Expenditure and Tax Outflows']
    },
    {
      id: 'internal-controls',
      title: 'Internal Financial Controls (IFC) & SOP Design',
      statute: 'Section 134(5)(e), Companies Act, 2013 & ICAI Guidance',
      scope: 'Designing robust internal controls over financial reporting (ICFR), standard operating procedures (SOPs) for procurement, sales billing, payroll, inventory counts, and dual-authorization approval hierarchies to prevent fraud.',
      deliverable: 'Risk Control Matrix (RCM), Process Flowcharts & Formal Internal Control Policy Manual',
      threshold: 'Private Limited Companies, Expanding Multi-Location Firms & Startups Preparing for Audits',
      documents: ['Existing Organizational Chart & Departmental Workflows', 'Approval Matrices and Delegation of Authority Limits', 'Current Accounting Software Access Logs & Chart of Accounts']
    },
    {
      id: 'mis-reporting',
      title: 'Monthly Executive MIS & Board Reporting',
      statute: 'Management Information Systems Framework',
      scope: 'Designing automated monthly financial dashboards presenting EBITDA, gross margins, debtor days, inventory turns, statutory compliance health, and variance against budget for founders and boards.',
      deliverable: 'Monthly C-Suite Financial Performance Pack & Executive Strategy Presentation',
      threshold: 'Founders, Promoters & Management Teams Seeking Clarity Beyond Raw Tally Balances',
      documents: ['Monthly Trial Balance & General Ledgers', 'Sales and Collections Target Data', 'Departmental Operating Expense Breakups', 'Statutory Payment Acknowledgements (GST, TDS, PF)']
    },
    {
      id: 'accounting-restructuring',
      title: 'Accounting System Design & Cloud ERP Setup',
      statute: 'Indian Accounting Standards (Ind AS / AS)',
      scope: 'Restructuring chaotic charts of accounts in Tally Prime, Zoho Books, QuickBooks, or SAP. Establishing proper ledger classifications, automated bank feeds, cost center allocations, and multi-branch consolidation.',
      deliverable: 'Standardized Chart of Accounts, Clean Ledger Hierarchy & ERP Configuration Dossier',
      threshold: 'Businesses Modernizing from Single-Entry or Disorganized Bookkeeping Systems',
      documents: ['Existing Tally / Accounting Software Backup', 'Branch-Wise Transaction Lists', 'Vendor and Customer Master Databases']
    }
  ];

  const cfoFaqItems: AccordionItem[] = [
    {
      id: 'faq-what-is-vcfo',
      title: 'What is a Virtual CFO, and why is it beneficial for growing businesses in Tirupati?',
      statuteReference: 'Management Accounting & Financial Governance Standards',
      content: (
        <p>
          A Virtual CFO (Chief Financial Officer) provides high-level financial leadership, cash flow planning, cost governance, and strategic advisory on an outsourced, fractional basis. Rather than incurring the heavy cost of a full-time executive (₹25L–₹50L+ annually), growing businesses in Tirupati access senior CA and CMA competence tailored to their exact scale, ensuring enterprise-grade controls, bank loan readiness, and margin improvement.
        </p>
      )
    },
    {
      id: 'faq-cma-benefit',
      title: 'How does CA Kavitha Vijay’s dual CA + CMA background benefit my business?',
      statuteReference: 'Chartered Accountant & ICMAI Merit AIR 49',
      content: (
        <p>
          CA Kavitha Vijay holds dual qualifications as a Chartered Accountant (ICAI) and a Cost &amp; Management Accountant (specifically attributed to ICMAI), securing All India Rank 49 in the CMA examination. While traditional CAs focus primarily on post-facto compliance and tax audits, a Cost Accountant provides forward-looking operational cost accounting: analyzing raw material yield, standard costing variances, break-even thresholds, and unit profitability to measurably improve net margins.
        </p>
      )
    },
    {
      id: 'faq-bank-cma-report',
      title: 'What is a CMA Report for bank loans, and why is it required by banks in Andhra Pradesh?',
      statuteReference: 'Reserve Bank of India (RBI) Lending Norms & Tandon Committee Guidelines',
      content: (
        <p>
          A CMA (Credit Monitoring Arrangement) report is a standardized multi-year financial document mandated by banks (such as SBI, Union Bank, and Canara Bank) to evaluate loan applications for Cash Credit (CC) limits, Overdraft (OD), and Term Loans. It analyzes past, current, and projected operating statements, working capital cycles, current ratios, debt-equity proportions, and Debt Service Coverage Ratios (DSCR) to establish the Maximum Permissible Bank Finance (MPBF).
        </p>
      )
    },
    {
      id: 'faq-fractional-scope',
      title: 'How does a Virtual CFO engagement work on a day-to-day basis?',
      statuteReference: 'Retainer Scope & Service Level Agreement (SLA)',
      content: (
        <p>
          We integrate directly with your accounting team. Your in-house accountants handle daily voucher entry while our team reviews reconciliations weekly, closes monthly MIS by the 5th of every month, monitors cash flow runways, structures advance taxes, and participates in monthly board-level strategy reviews with CA Kavitha Vijay.
        </p>
      )
    }
  ];

  const cfoFaqAnswers: Record<string, string> = {
    'faq-what-is-vcfo': 'A Virtual CFO (Chief Financial Officer) provides high-level financial leadership, cash flow planning, cost governance, and strategic advisory on an outsourced, fractional basis. Rather than incurring the heavy cost of a full-time executive, growing businesses in Tirupati access senior CA and CMA competence tailored to their exact scale.',
    'faq-cma-benefit': 'CA Kavitha Vijay holds dual qualifications as a Chartered Accountant (ICAI) and a Cost & Management Accountant (specifically attributed to ICMAI), securing All India Rank 49 in the CMA examination. A Cost Accountant provides forward-looking operational cost accounting: analyzing raw material yield, standard costing variances, break-even thresholds, and unit profitability.',
    'faq-bank-cma-report': 'A CMA (Credit Monitoring Arrangement) report is a standardized multi-year financial document mandated by banks to evaluate loan applications for Cash Credit (CC) limits, Overdraft (OD), and Term Loans. It analyzes past, current, and projected operating statements, working capital cycles, and DSCR.',
    'faq-fractional-scope': 'We integrate directly with your accounting team. Your in-house accountants handle daily voucher entry while our team reviews reconciliations weekly, closes monthly MIS by the 5th of every month, monitors cash flow runways, and coordinates monthly board-level strategy reviews.'
  };

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Virtual CFO Services in Tirupati', path: '/services/virtual-cfo-tirupati' }
  ];

  return (
    <div className="bg-[#F1EBDD] text-[#35271F] min-h-screen page-reveal">
      <SEOHead
        title="Virtual CFO Services in Tirupati | CMA | Kavitha & Associates"
        description="Outsourced Virtual CFO services in Tirupati led by CA Kavitha Vijay (CMA AIR 49 ICMAI). Bank CMA data, monthly MIS, cash flow forecasting & unit-cost modeling."
        canonicalPath="/services/virtual-cfo-tirupati"
        breadcrumbs={breadcrumbs}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Virtual CFO & Strategic Financial Governance in Tirupati',
            serviceType: 'Strategic Business Advisory & Virtual CFO',
            provider: {
              '@type': 'AccountingService',
              '@id': 'https://kavithaassociates.com/#organization',
              name: 'Kavitha & Associates',
              url: 'https://kavithaassociates.com/',
              telephone: firm.contact.primaryPhone,
            },
            areaServed: ['Tirupati', 'Sri City', 'Renigunta', 'Chittoor', 'Nellore', 'Andhra Pradesh', 'India'],
            description: 'Outsourced financial controllership, bank CMA data syndication, unit cost modeling, and executive MIS advisory led by CA Kavitha Vijay (CMA AIR 49 ICMAI).'
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: cfoFaqItems.map(f => ({
              '@type': 'Question',
              name: f.title,
              acceptedAnswer: {
                '@type': 'Answer',
                text: cfoFaqAnswers[f.id] || (typeof f.content === 'string' ? f.content : 'Management accounting guidance based on professional ICMAI standards.')
              }
            }))
          }
        ]}
      />

      {/* 1. Header Banner */}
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
            <span className="text-[#B49A64] font-semibold">Virtual CFO Practice</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-2.5 flex-wrap v8-hero-cascade" style={{ animationDelay: '80ms' }}>
              <Badge variant="kicker">PRAC-05 / ADVISORY &amp; VIRTUAL CFO</Badge>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B241C] border border-[#B49A64]/30 text-xs text-[#B49A64]">
                <LineChart className="w-4 h-4 text-[#B49A64] shrink-0" />
                <span>Dual CA + CMA AIR 49 (ICMAI) Leadership</span>
              </div>
            </div>

            <h1 className="font-editorial-h1 text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#F1EBDD] leading-tight v8-hero-cascade" style={{ animationDelay: '160ms' }}>
              Strategic Financial Governance &amp; Virtual CFO
            </h1>

            <p className="font-editorial-body text-sm sm:text-base text-[#F1EBDD]/80 leading-relaxed v8-hero-cascade" style={{ animationDelay: '240ms' }}>
              Outsourced financial leadership, bank loan CMA data preparation, unit-cost modeling, and executive decision support for expanding enterprises. Supervised directly by CA Kavitha Vijay (B.Com, CA, CMA AIR 49 ICMAI).
            </p>
            <ArchitecturalLines type="double-rule" variant="bronze" length="100px" className="my-3 opacity-60" />
          </div>
        </div>
      </section>

      {/* 2. Dual CA + CMA Competence Strip */}
      <section className="py-10 bg-[#FAF7F0] border-b border-[#D8D0BE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer staggerMs={80} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem index={0} distance={18} durationMs={550} className="h-full flex">
              <div className="w-full flex items-start gap-4 p-5 rounded-2xl bg-[#FFFFFF] border border-[#D8D0BE] shadow-xs surface-sheen card-service-ledger relative overflow-hidden group">
                <div className="w-12 h-12 rounded-xl bg-[#183529] text-[#B49A64] flex items-center justify-center shrink-0 border border-[#B49A64]/30 motion-safe:group-hover:scale-105 motion-safe:group-hover:rotate-6 group-hover:border-[#C5A059] transition-all duration-300 motion-reduce:transition-none">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F1EBDD] text-[#7E5E1E] font-mono text-[10px] font-semibold border border-[#D8D0BE]">
                    Rank Advantage
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#183529]">
                    CMA All India Rank 49 (ICMAI)
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                    Nationally ranked cost and management accounting competence delivering actionable insights on unit economics and cost optimization.
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem index={1} distance={18} durationMs={550} className="h-full flex">
              <div className="w-full flex items-start gap-4 p-5 rounded-2xl bg-[#FFFFFF] border border-[#D8D0BE] shadow-xs surface-sheen card-service-ledger relative overflow-hidden group">
                <div className="w-12 h-12 rounded-xl bg-[#183529] text-[#B49A64] flex items-center justify-center shrink-0 border border-[#B49A64]/30 motion-safe:group-hover:scale-105 motion-safe:group-hover:rotate-6 group-hover:border-[#C5A059] transition-all duration-300 motion-reduce:transition-none">
                  <Coins className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F1EBDD] text-[#7E5E1E] font-mono text-[10px] font-semibold border border-[#D8D0BE]">
                    Credit Readiness
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#183529]">
                    Bank Loan CMA Reports
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                    Bank-compliant CMA data packs, DSCR calculations, and project reports designed to secure working capital and term loan approvals.
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem index={2} distance={18} durationMs={550} className="h-full flex">
              <div className="w-full flex items-start gap-4 p-5 rounded-2xl bg-[#FFFFFF] border border-[#D8D0BE] shadow-xs surface-sheen card-service-ledger relative overflow-hidden group">
                <div className="w-12 h-12 rounded-xl bg-[#183529] text-[#B49A64] flex items-center justify-center shrink-0 border border-[#B49A64]/30 motion-safe:group-hover:scale-105 motion-safe:group-hover:rotate-6 group-hover:border-[#C5A059] transition-all duration-300 motion-reduce:transition-none">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F1EBDD] text-[#7E5E1E] font-mono text-[10px] font-semibold border border-[#D8D0BE]">
                    Executive Clarity
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#183529]">
                    Monthly Financial MIS
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                    Structured C-suite dashboards transforming raw general ledger balances into clear revenue, margin, and working capital indicators.
                  </p>
                </div>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* 3. The 6 Mandate Pillars */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-[#F1EBDD] border-b border-[#D8D0BE] texture-warm-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal delay={60} duration={650}>
            <div className="max-w-3xl space-y-2">
              <Badge variant="statutory">PRACTICE SPECTRUM • 6 MANDATE PILLARS</Badge>
              <h2 className="font-editorial-h2 text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#183529]">
                Strategic Financial Governance for Growing Businesses
              </h2>
              <p className="font-editorial-body text-xs sm:text-sm text-[#525954] leading-relaxed">
                We bridge statutory compliance with commercial profitability, providing leadership across credit syndication, cost reduction, and internal controls.
              </p>
              <div className="pt-1">
                <AnimatedDivider variant="bronze" length="90px" hasEndpointDots className="opacity-75" />
              </div>
            </div>
          </Reveal>

          <StaggerContainer staggerMs={75} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {cfoStreams.map((stream, idx) => (
              <StaggerItem key={stream.id} index={idx} distance={18} durationMs={550} className="h-full flex">
                <div className="w-full bg-[#FAF7F0] p-6 sm:p-8 rounded-2xl border border-[#D8D0BE] shadow-xs flex flex-col justify-between space-y-4 surface-sheen card-service-ledger relative overflow-hidden group">
                  <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                  <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-[11px] text-[#7E5E1E] bg-[#FFFFFF] px-2.5 py-0.5 rounded-full border border-[#D8D0BE]">
                        {stream.statute}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#183529]">
                      {stream.title}
                    </h3>

                    <p className="font-editorial-body text-xs sm:text-sm text-[#525954] leading-relaxed">
                      {stream.scope}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-[#D8D0BE]/70 text-xs">
                      <div>
                        <strong className="text-[#183529] font-semibold">Deliverable: </strong>
                        <span className="text-[#35271F]">{stream.deliverable}</span>
                      </div>
                      <div>
                        <strong className="text-[#7E5E1E] font-semibold">Target Entity: </strong>
                        <span className="text-[#525954]">{stream.threshold}</span>
                      </div>
                    </div>

                    <div className="bg-[#FFFFFF] rounded-xl p-3.5 border border-[#D8D0BE]/80 mt-2">
                      <span className="font-mono text-[10px] text-[#183529] font-bold uppercase tracking-wider block mb-1.5">
                        Required Documents &amp; Inputs:
                      </span>
                      <ul className="space-y-1">
                        {stream.documents.map((doc, dIdx) => (
                          <li key={dIdx} className="text-xs text-[#35271F] flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#D8D0BE] flex items-center justify-between relative z-10">
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#183529] hover:text-[#071B14] min-h-[44px] group/link"
                    >
                      <span>Engage on this mandate</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B49A64] motion-safe:group-hover/link:translate-x-0.5 transition-transform motion-reduce:transition-none" />
                    </Link>
                    <a
                      href={`tel:${firm.contact.primaryPhoneClean}`}
                      className="text-xs font-semibold text-[#525954] hover:text-[#183529] flex items-center gap-1 min-h-[44px]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#B49A64]" />
                      <span>Call Chambers</span>
                    </a>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Interactive Botanical Ledger Virtual CFO Readiness & Working Capital Diagnostic Tool */}
      <section className="py-12 sm:py-16 bg-[#0B241C] border-b border-[#B49A64]/30 texture-architectural-lines">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Reveal delay={60} duration={650}>
            <VirtualCFOReadinessTool />
          </Reveal>

          {/* Contextual Knowledge Bank & Corporate Portals Callout */}
          <Reveal delay={80} duration={650}>
            <KnowledgeBankCard 
              variant="dark" 
              context="cfo" 
              to="/knowledge-bank"
            />
          </Reveal>
        </div>
      </section>

      {/* 4. Virtual CFO vs Full-Time CFO Economic Comparison Matrix */}
      <section className="py-12 sm:py-16 bg-[#FAF7F0] border-b border-[#D8D0BE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Reveal delay={60} duration={650}>
            <div className="max-w-3xl space-y-2">
              <Badge variant="gold">ECONOMIC &amp; COMPETENCE COMPARISON</Badge>
              <h2 className="font-editorial-h2 text-2xl sm:text-3xl font-serif font-bold text-[#183529]">
                Virtual CFO vs. Full-Time CFO
              </h2>
              <p className="font-editorial-body text-xs sm:text-sm text-[#525954]">
                Clear comparative analysis demonstrating why growing enterprises choose the fractional advisory model.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80} duration={650}>
            <div className="overflow-x-auto bg-[#FFFFFF] rounded-2xl border border-[#D8D0BE] shadow-xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#D8D0BE] bg-[#FAF7F0] text-[#7E5E1E] font-mono">
                    <th className="p-4">Decision Dimension</th>
                    <th className="p-4 text-[#183529]">CA Kavitha &amp; Associates (Virtual CFO)</th>
                    <th className="p-4">Traditional Full-Time In-House CFO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0BE]/60 text-[#35271F]">
                  <tr className="hover:bg-[#FAF7F0]/70 transition-colors motion-reduce:transition-none">
                    <td className="p-4 font-semibold text-[#183529]">Annual Financial Outlay</td>
                    <td className="p-4 font-bold text-emerald-800 tabular-nums">₹4–12 Lakhs / year (Predictable Retainer)</td>
                    <td className="p-4 text-[#525954] tabular-nums">₹30–60+ Lakhs / year + Bonus + Benefits</td>
                  </tr>
                  <tr className="hover:bg-[#FAF7F0]/70 transition-colors motion-reduce:transition-none">
                    <td className="p-4 font-semibold text-[#183529]">Technical Competence Depth</td>
                    <td className="p-4 font-bold text-[#183529]">Dual CA + CMA AIR 49 (ICMAI) + Big 4 IPO Experience</td>
                    <td className="p-4 text-[#525954]">Single executive generalist qualification</td>
                  </tr>
                  <tr className="hover:bg-[#FAF7F0]/70 transition-colors motion-reduce:transition-none">
                    <td className="p-4 font-semibold text-[#183529]">Multi-Statute Firm Support</td>
                    <td className="p-4 font-bold text-[#183529]">Backed by in-house Audit, Direct Tax, GST &amp; ROC teams</td>
                    <td className="p-4 text-[#525954]">Must still hire external CA firms for statutory filings</td>
                  </tr>
                  <tr className="hover:bg-[#FAF7F0]/70 transition-colors motion-reduce:transition-none">
                    <td className="p-4 font-semibold text-[#183529]">Commitment &amp; Flexibility</td>
                    <td className="p-4 font-bold text-[#183529]">Month-to-month or annual scalable retainers</td>
                    <td className="p-4 text-[#525954]">Long-term employment liability and severance risk</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. The 3 Retainer Tiers */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#F1EBDD] border-b border-[#D8D0BE] texture-warm-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal delay={60} duration={650}>
            <div className="max-w-3xl space-y-2">
              <Badge variant="gold">STRUCTURED ENGAGEMENT TIERS</Badge>
              <h2 className="font-editorial-h2 text-2xl sm:text-3xl font-serif font-bold text-[#183529]">
                Virtual CFO Retainership Tiers
              </h2>
              <p className="font-editorial-body text-xs sm:text-sm text-[#525954]">
                Select the governance tier matched to your operating revenue and financial complexity.
              </p>
            </div>
          </Reveal>

          <StaggerContainer staggerMs={85} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem index={0} distance={18} durationMs={550} className="h-full flex">
              <div className="w-full bg-[#FAF7F0] p-6 sm:p-8 rounded-2xl border border-[#D8D0BE] shadow-xs space-y-5 flex flex-col justify-between surface-sheen card-service-ledger relative overflow-hidden group">
                <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <div className="space-y-3 relative z-10">
                  <span className="font-mono text-xs font-bold text-[#7E5E1E] uppercase tracking-wider block">
                    Tier 01
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#183529]">
                    Emerging Startup Retainer
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                    Tailored for funded ventures and early-stage companies requiring clean accounting architecture, monthly budget tracking, and statutory compliance oversight.
                  </p>
                  <ul className="space-y-2 text-xs text-[#35271F] pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Monthly Chart of Accounts Review</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Monthly Executive MIS Dashboard</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Quarterly Advance Tax Projections</span>
                    </li>
                  </ul>
                </div>
                <Button to="/contact" variant="outline" size="sm" className="w-full relative z-10">
                  Discuss Startup Scope
                </Button>
              </div>
            </StaggerItem>

            <StaggerItem index={1} distance={18} durationMs={550} className="h-full flex">
              <div className="w-full bg-[#071B14] text-[#F1EBDD] p-6 sm:p-8 rounded-2xl border border-[#B49A64]/40 shadow-xl space-y-5 flex flex-col justify-between surface-sheen texture-architectural-lines relative overflow-hidden group hover:border-[#B49A64]/80 hover:shadow-[0_20px_48px_rgba(7,27,20,0.45)] motion-safe:hover:-translate-y-1 transition-all duration-300 motion-reduce:transition-none">
                <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A64]/40 to-transparent group-hover:via-[#B49A64] transition-all duration-500 motion-reduce:transition-none pointer-events-none" aria-hidden="true" />
                <span className="corner-bracket corner-bracket-tl opacity-45 group-hover:opacity-90 transition-opacity duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <span className="corner-bracket corner-bracket-tr opacity-45 group-hover:opacity-90 transition-opacity duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <span className="corner-bracket corner-bracket-bl opacity-45 group-hover:opacity-90 transition-opacity duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <span className="corner-bracket corner-bracket-br opacity-45 group-hover:opacity-90 transition-opacity duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <div className="space-y-3 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#B49A64] uppercase tracking-wider block">
                      Tier 02 • Recommended
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#183529] text-[#B49A64] border border-[#B49A64]/30">
                      Most Selected
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#F1EBDD]">
                    MSME Growth Retainer
                  </h3>
                  <p className="font-editorial-body text-xs text-[#F1EBDD]/80 leading-relaxed">
                    Designed for established manufacturing, retail, and trading enterprises with revenues between ₹5 Cr and ₹50 Cr seeking working capital maximization and margin control.
                  </p>
                  <ul className="space-y-2 text-xs text-[#F1EBDD]/90 pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Bank CMA Data &amp; Credit Syndication</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Weekly 13-Week Cash Flow Models</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Unit Costing &amp; Margin Leakage Audits</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>GST &amp; TDS Multi-Branch Oversight</span>
                    </li>
                  </ul>
                </div>
                <Button to="/contact" variant="primary" size="sm" className="w-full relative z-10">
                  Discuss Growth Retainer
                </Button>
              </div>
            </StaggerItem>

            <StaggerItem index={2} distance={18} durationMs={550} className="h-full flex">
              <div className="w-full bg-[#FAF7F0] p-6 sm:p-8 rounded-2xl border border-[#D8D0BE] shadow-xs space-y-5 flex flex-col justify-between surface-sheen card-service-ledger relative overflow-hidden group">
                <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-t-2 border-l-2 border-[#B49A64]/35 rounded-tl-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 motion-safe:group-hover:w-5 motion-safe:group-hover:h-5 border-b-2 border-r-2 border-[#B49A64]/35 rounded-br-sm pointer-events-none group-hover:border-[#B49A64]/80 transition-all duration-300 motion-reduce:transition-none" aria-hidden="true" />
                <div className="space-y-3 relative z-10">
                  <span className="font-mono text-xs font-bold text-[#7E5E1E] uppercase tracking-wider block">
                    Tier 03
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#183529]">
                    Enterprise Governance
                  </h3>
                  <p className="font-editorial-body text-xs text-[#525954] leading-relaxed">
                    Comprehensive controllership for mid-market corporate groups, real estate developers, and institutions preparing for private equity or major expansions.
                  </p>
                  <ul className="space-y-2 text-xs text-[#35271F] pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Full Board Advisory &amp; Investor Packs</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Internal Financial Controls (IFC) Setup</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B49A64] shrink-0" />
                      <span>Multi-Entity Consolidation &amp; M&amp;A Scoping</span>
                    </li>
                  </ul>
                </div>
                <Button to="/contact" variant="outline" size="sm" className="w-full relative z-10">
                  Discuss Enterprise Scope
                </Button>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* 6. Virtual CFO Statutory FAQs Accordion */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#FAF7F0]">
        <Reveal delay={60} duration={650}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <Badge variant="gold">STRATEGIC CLARIFICATIONS</Badge>
              <h2 className="font-editorial-h2 text-2xl sm:text-3xl font-serif font-bold text-[#183529]">
                Frequently Asked Questions on Virtual CFO
              </h2>
              <p className="font-editorial-body text-xs sm:text-sm text-[#525954]">
                Management accounting guidance based on professional ICMAI standards.
              </p>
            </div>

            <Accordion items={cfoFaqItems} defaultExpandedId="faq-what-is-vcfo" />
          </div>
        </Reveal>
      </section>

      {/* 7. Consultation Desk CTA */}
      <section className="py-12 sm:py-16 bg-[#F1EBDD] text-center border-t border-[#D8D0BE] texture-warm-ivory">
        <Reveal delay={60} duration={650}>
          <div className="max-w-3xl mx-auto px-4 space-y-4">
            <Badge variant="gold">C-SUITE FINANCIAL ADVISORY</Badge>
            <h2 className="font-editorial-h2 text-2xl sm:text-4xl font-serif font-bold text-[#183529]">
              Strengthen Financial Controls &amp; Working Capital
            </h2>
            <p className="font-editorial-body text-xs sm:text-sm text-[#525954] max-w-xl mx-auto leading-relaxed">
              Partner with CA Kavitha Vijay to prepare bank loan CMA reports, streamline accounting systems, and gain visibility over business margins.
            </p>
            <div className="pt-4 flex justify-center gap-3 flex-wrap">
              <Button to="/contact" variant="primary" size="md" dualArrow>
                Schedule CFO Discovery Meeting
              </Button>
              <a
                href={getRouteWhatsAppUrl('/services/virtual-cfo-tirupati')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md hover:-translate-y-0.5 active:scale-95 btn-tactile motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 min-h-[44px]"
              >
                <MessageSquare className="w-4 h-4 text-white" />
                <span>WhatsApp CFO Desk</span>
              </a>
              <button
                type="button"
                onClick={() => setChecklistOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#183529] hover:bg-[#294B39] text-[#B49A64] border border-[#B49A64]/50 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-95 btn-tactile motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 min-h-[44px]"
              >
                <CheckSquare className="w-4 h-4 text-[#B49A64]" />
                <span>Compliance Checklist</span>
              </button>
              <Button href={`tel:${firm.contact.primaryPhoneClean}`} variant="outline" size="md" leftIcon={<Phone className="w-4 h-4 text-[#B49A64]" />}>
                Call Senior Partner
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      <StatutoryChecklistModal
        isOpen={checklistOpen}
        onClose={() => setChecklistOpen(false)}
        defaultTab="tax"
      />
    </div>
  );
};

export default VirtualCFOPage;
