import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SkipToContent } from './SkipToContent';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileDrawer } from './MobileDrawer';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { MobileActionBar } from './MobileActionBar';
import { BackToTop } from './BackToTop';
import { CookieConsentBanner } from './CookieConsentBanner';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { StatutoryChecklistModal } from '../common/StatutoryChecklistModal';
import { FirmAssistantWidget } from '../assistant/FirmAssistantWidget';
import { PageTransition } from '../animation';

const PublicRouteFallback: React.FC = () => (
  <div className="min-h-[60vh] bg-[#F1EBDD] flex flex-col items-center justify-center px-4 py-16">
    <div className="w-40 h-[2px] bg-[#D8D0BE] rounded-full overflow-hidden mb-3">
      <div className="w-1/3 h-full bg-gradient-to-r from-[#9E844E] via-[#B49A64] to-[#D4AF37] route-loading-bar" />
    </div>
    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7E5E1E]">
      Loading Chambers Dossier
    </span>
  </div>
);

export const PublicLayout: React.FC = () => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex flex-col min-h-screen bg-[#F1EBDD] text-[#35271F] font-sans selection:bg-[#294B39] selection:text-[#F1EBDD] relative overflow-x-clip w-full max-w-full pb-16 md:pb-0">
      <SkipToContent />
      <Navbar onOpenMobileDrawer={() => setMobileDrawerOpen(true)} />
      <main id="main-content" tabIndex={-1} className="flex-grow outline-none focus:outline-none">
        <ErrorBoundary>
          <React.Suspense fallback={<PublicRouteFallback />}>
            <PageTransition locationKey={location.pathname}>
              <Outlet />
            </PageTransition>
          </React.Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <MobileDrawer isOpen={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} />
      <FloatingWhatsApp />
      <MobileActionBar onOpenChecklist={() => setIsChecklistOpen(true)} />
      <StatutoryChecklistModal isOpen={isChecklistOpen} onClose={() => setIsChecklistOpen(false)} />
      <BackToTop />
      <CookieConsentBanner />
      <FirmAssistantWidget />
    </div>
  );
};

export default PublicLayout;
