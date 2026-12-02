import React, { useRef, useEffect } from 'react';
import { X, RotateCcw, ShieldCheck } from 'lucide-react';
import { AssistantMessage, AssistantHandoffInfo } from './AssistantMessage';
import { AssistantInput } from './AssistantInput';
import { SuggestedQuestions } from './SuggestedQuestions';
import { AssistantDisclaimer } from './AssistantDisclaimer';
import { AssistantTypingIndicator } from './AssistantTypingIndicator';
import { useFirmData } from '../../../context/FirmDataContext';
import { useReducedMotion } from '../animation/useReducedMotion';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: { title: string; url: string }[];
  timestamp: string;
  handoff?: AssistantHandoffInfo;
}

export interface AssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  onClearConversation: () => void;
  onNavigateToCitation?: () => void;
}

export const AssistantPanel: React.FC<AssistantPanelProps> = ({
  isOpen,
  onClose,
  messages,
  isLoading,
  onSendMessage,
  onClearConversation,
  onNavigateToCitation
}) => {
  const { data: FIRM_DATA } = useFirmData();
  const isReduced = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Auto-scroll to bottom on new message or loading state (preserve Welcome Plaque on initial empty open)
  useEffect(() => {
    if (isOpen && (messages.length > 0 || isLoading)) {
      const container = scrollContainerRef.current;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: isReduced ? 'auto' : 'smooth',
        });
      }
    }
  }, [messages, isLoading, isOpen, isReduced]);

  // Focus management & Escape key to close panel
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else if (!isOpen && wasOpenRef.current) {
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (
        prev?.isConnected &&
        (!document.activeElement || document.activeElement === document.body)
      ) {
        requestAnimationFrame(() => prev.focus());
      }
    }
    wasOpenRef.current = isOpen;

    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const hadFocusInside = Boolean(panelRef.current?.contains(document.activeElement));
        const prev = previousFocusRef.current;
        if (hadFocusInside) {
          previousFocusRef.current = null;
        }
        onCloseRef.current();
        if (hadFocusInside && prev?.isConnected) {
          requestAnimationFrame(() => prev.focus());
        }
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => {
          const style = window.getComputedStyle(el);
          return (
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            (el.offsetParent !== null || el.getClientRects().length > 0)
          );
        });

        if (focusables.length === 0) {
          e.preventDefault();
          panelRef.current.focus();
          return;
        }

        const firstElement = focusables[0];
        const lastElement = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        const isInside = active ? panelRef.current.contains(active) : false;

        if (e.shiftKey) {
          if (!isInside || active === firstElement || active === panelRef.current) {
            e.preventDefault();
            lastElement.focus();
          }
        } else if (!isInside || active === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Kavitha & Associates Firm Assistant"
      className="fixed bottom-20 right-3.5 sm:bottom-24 sm:right-6 md:bottom-24 md:right-8 z-50 w-[calc(100vw-28px)] sm:w-[400px] md:w-[420px] max-h-[calc(100dvh-6.5rem)] sm:max-h-[min(600px,calc(100dvh-var(--ka-nav-height,104px)-7.5rem))] flex flex-col bg-[#F1EBDD] rounded-2xl border-2 border-[#B49A64]/60 shadow-2xl overflow-hidden font-sans v8-panel-reveal"
    >
      {/* 1. Header Desk: Deep Evergreen with Antique Bronze */}
      <div className="bg-[#071B14] text-[#F1EBDD] p-3.5 sm:p-4 border-b border-[#B49A64]/30 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white p-1 border border-[#B49A64]/60 shadow-xs flex items-center justify-center shrink-0">
            <img src="/brand/ca-india-logo.webp" alt="CA India" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-sm sm:text-base text-[#F1EBDD] leading-tight">
              Firm Information Assistant
            </h2>
            <div className="flex items-center gap-1.5 text-[10px] text-[#B49A64] font-medium tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
              <span>Kavitha &amp; Associates • Tirupati Chambers</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onClearConversation}
            className="btn-tactile min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-1.5 rounded-lg text-[#AAB4A0] hover:text-[#F1EBDD] hover:bg-[#183529] transition-colors"
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="btn-tactile min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-1.5 rounded-lg text-[#AAB4A0] hover:text-[#F1EBDD] hover:bg-[#183529] transition-colors"
            title="Close Assistant"
            aria-label="Close Assistant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Scrollable Conversation Workspace */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 p-3 sm:p-4 overflow-y-auto space-y-3 bg-[#FAF7F0] overscroll-contain"
      >
        {/* Welcome Plaque: Authoritative CA Chambers Standards */}
        <div className="p-3 sm:p-3.5 rounded-xl bg-white border border-[#D8D0BE] text-xs leading-relaxed space-y-2 shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#D8D0BE]/60 pb-2">
            <div className="flex items-center gap-1.5 font-serif font-bold text-sm text-[#071B14]">
              <ShieldCheck className="w-4 h-4 text-[#B49A64]" />
              <span>Kavitha &amp; Associates</span>
            </div>
            <span className="text-[10px] font-mono tracking-wide px-2 py-0.5 rounded-full bg-[#FAF7F0] text-[#7E5E1E] border border-[#B49A64]/30 font-semibold">
              Tirupati Chambers
            </span>
          </div>

          <p className="text-[#35271F]">
            Welcome to the firm&apos;s source-grounded information assistant, operating in strict adherence to the <strong className="font-semibold text-[#071B14]">ICAI Code of Ethics</strong>. I can assist you with verified statutory details across our primary practice areas:
          </p>

          <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#183529] font-medium py-0.5">
            <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#FAF7F0] border border-[#D8D0BE]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0" />
              <span>Direct Tax (IT Act 1961)</span>
            </div>
            <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#FAF7F0] border border-[#D8D0BE]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0" />
              <span>GST Compliance &amp; Audit</span>
            </div>
            <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#FAF7F0] border border-[#D8D0BE]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0" />
              <span>Companies Act 2013 &amp; MCA</span>
            </div>
            <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#FAF7F0] border border-[#D8D0BE]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0" />
              <span>Statutory Audit &amp; 44AB</span>
            </div>
            <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#FAF7F0] border border-[#D8D0BE]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0" />
              <span>RERA Form 3 Certifications</span>
            </div>
            <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#FAF7F0] border border-[#D8D0BE]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B49A64] shrink-0" />
              <span>Virtual CFO Advisory</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#D8D0BE]/60 text-[10px] text-[#7E5E1E]">
            <span>Need direct consultation?</span>
            <div className="flex items-center gap-2">
              <a
                href={FIRM_DATA.contact.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
              >
                <span>WhatsApp</span>
              </a>
              <span className="text-[#AAB4A0]">•</span>
              <a
                href={`tel:${FIRM_DATA.contact.primaryPhoneClean?.startsWith('+') ? FIRM_DATA.contact.primaryPhoneClean : `+${FIRM_DATA.contact.primaryPhoneClean || '919626350900'}`}`}
                className="inline-flex items-center gap-1 font-semibold text-[#183529] hover:text-[#071B14] underline underline-offset-2"
              >
                <span>Call Chambers</span>
              </a>
            </div>
          </div>
        </div>

        {/* Suggested Quick Question Chips */}
        {messages.length <= 1 && (
          <SuggestedQuestions
            onSelectQuestion={onSendMessage}
            disabled={isLoading}
          />
        )}

        {/* Render Chat Messages */}
        {messages.map((msg) => (
          <AssistantMessage
            key={msg.id}
            role={msg.role}
            content={msg.content}
            citations={msg.citations}
            timestamp={msg.timestamp}
            handoff={msg.handoff}
            onNavigate={onNavigateToCitation}
            onHandoffClick={() => {
              if (!msg.handoff?.whatsappUrl) {
                const url = FIRM_DATA.contact.whatsappLink;
                window.open(url, '_blank', 'noopener,noreferrer');
              }
            }}
            onPhoneClick={() => {
              if (!msg.handoff?.phoneUrl) {
                const rawClean = FIRM_DATA.contact.primaryPhoneClean || '919626350900';
                const phoneHref = `tel:${rawClean.startsWith('+') ? rawClean : `+${rawClean}`}`;
                window.location.href = phoneHref;
              }
            }}
          />
        ))}

        {/* Active Typing Indicator */}
        {isLoading && (
          <div className="py-1">
            <AssistantTypingIndicator />
          </div>
        )}
      </div>

      {/* 3. Input Console & Legal Disclaimer Desk */}
      <div className="p-3 sm:p-3.5 bg-white border-t border-[#D8D0BE] space-y-2 shrink-0">
        <AssistantInput
          onSendMessage={onSendMessage}
          isLoading={isLoading}
        />
        <AssistantDisclaimer />
      </div>
    </div>
  );
};

export default AssistantPanel;
