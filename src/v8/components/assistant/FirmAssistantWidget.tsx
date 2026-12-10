import React, { useState, useCallback, useRef } from 'react';
import { AssistantLauncher } from './AssistantLauncher';
import { AssistantPanel, ChatMessage } from './AssistantPanel';

export const FirmAssistantWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;
  const inFlightRef = useRef(false);
  const msgCounterRef = useRef(0);

  const handleSendMessage = useCallback(async (userText: string) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    const nextId = (prefix: string) => `${prefix}_${Date.now()}_${++msgCounterRef.current}`;
    const userMessageId = nextId('msg');
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const historyPayload = messagesRef.current.slice(-6).map((m) => ({
      role: m.role,
      content: m.content
    }));

    const newUserMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: userText,
      timestamp
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/public/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: historyPayload
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const assistantMessageId = nextId('ast');
      const respTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const newAssistantMsg: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: data.answer || "I don't have approved public information regarding this inquiry. Please contact our chambers directly.",
        citations: Array.isArray(data.citations) ? data.citations : [],
        timestamp: respTimestamp,
        handoff: data.handoff
      };

      setMessages((prev) => [...prev, newAssistantMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: nextId('err'),
        role: 'assistant',
        content: 'Unable to connect to the firm information service. Please verify your connection or connect directly with our chambers desk via WhatsApp or phone.',
        citations: [{ title: 'Chambers Contact Desk', url: '/contact' }],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        handoff: {
          available: true,
          label: 'WhatsApp Chambers',
          whatsappUrl: 'https://wa.me/917569973906?text=' + encodeURIComponent('Hello CA Kavitha Vijay (Kavitha & Associates), I would like to schedule a statutory consultation.'),
          phoneUrl: 'tel:+917569973906',
          phoneDisplay: '+91 75699 73906'
        }
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }, []);

  const handleClear = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <>
      <AssistantLauncher
        isOpen={isOpen}
        onToggle={() => setIsOpen((prev) => !prev)}
      />
      <AssistantPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
        onClearConversation={handleClear}
        onNavigateToCitation={() => setIsOpen(false)}
      />
    </>
  );
};

export default FirmAssistantWidget;
