import React, { useState, useRef, useEffect } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  X,
  Sparkles,
  Send,
  Bot,
  User,
  RefreshCw,
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const ConciergeDrawer: React.FC = () => {
  const {
    language,
    t,
    isConciergeOpen,
    setIsConciergeOpen,
  } = useMilo();

  const isFa = language === 'fa';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: isFa
        ? 'درود بر شما. من میزبان هوشمند میلو هستم. درباره اصالت مواد اولیه، ترکیب طعم‌های ایتالیایی با ذائقه ایرانی یا جزییات اقامتگاه طهران در خدمت شما هستم.'
        : 'Benvenuto. I am the MILO Concierge. I can guide you through our culinary provenance, flavor profiles between Italy and Iran, or details about the TEHRAN residency.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = isFa
    ? [
        'ساندویچ مورتادلا کرمانی چه ترکیب طعمی دارد؟',
        'استراچاتلا و آلبالوی دماوند چگونه تهیه می‌شوند؟',
        'ساعات و آدرس تحویل اقامتگاه طهران چیست؟',
      ]
    : [
        'What makes the Kerman mortadella unique?',
        'Tell me about the Stracciatella & Damavand Amarena.',
        'What are the collection times and address for TEHRAN?',
      ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isConciergeOpen) {
      scrollToBottom();
    }
  }, [messages, isConciergeOpen]);

  const handleSend = async (textToSend?: string) => {
    const question = textToSend || input;
    if (!question.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: question.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/v1/concierge/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question.trim(),
          history: updatedHistory.slice(-6).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            content: m.content,
          })),
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || (isFa ? 'پاسخی دریافت نشد.' : 'No reply received.'),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: isFa
            ? 'متاسفانه در برقراری ارتباط مشکلی پیش آمد. لطفاً دوباره امتحان کنید.'
            : 'Unable to reach the concierge host right now. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConciergeOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-md h-full bg-[var(--cream)] border-l-2 border-[var(--ink)] shadow-2xl flex flex-col justify-between text-[var(--ink)] font-mono-code text-xs">
        {/* Drawer Header */}
        <div className="p-4 bg-[var(--ink)] text-[var(--cream)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[var(--rust)] text-[var(--cream)] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-[var(--cream)]">
                {t.concierge_title}
              </h3>
              <p className="text-[10px] text-[var(--cream)]/70 font-mono-code">
                {isFa ? 'راهنمای مهمانان و اصالت طعم‌ها' : 'Hospitality & Terroir Advisor'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsConciergeOpen(false)}
            className="p-1 text-[var(--cream)]/70 hover:text-[var(--cream)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 font-mono-code">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-2.5 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-7 h-7 flex items-center justify-center shrink-0 text-xs ${
                  msg.role === 'user'
                    ? 'bg-[var(--rust)] text-[var(--cream)]'
                    : 'bg-[var(--ink)] text-[var(--cream)]'
                }`}
              >
                {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[80%] p-3.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[var(--rust)] text-[var(--cream)]'
                    : 'bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)]'
                }`}
              >
                <p className="whitespace-pre-wrap font-body text-xs">{msg.content}</p>
                <span
                  className={`text-[9px] block mt-1 ${
                    msg.role === 'user' ? 'text-[var(--cream)]/80 text-right' : 'text-[var(--ink)]/60'
                  }`}
                >
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[var(--rust)] p-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{isFa ? 'میلو در حال پاسخ...' : 'MILO Concierge is composing...'}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Inquiries */}
        <div className="px-4 py-2 border-t border-[var(--line)] space-y-1 bg-[var(--paper)]">
          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/70 block mb-1">
            {isFa ? 'پرسش‌های متداول مهمانان:' : 'Suggested Inquiries:'}
          </span>
          <div className="flex flex-col gap-1">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="text-left text-[11px] text-[var(--rust)] hover:underline px-1 py-0.5 transition-colors text-ellipsis overflow-hidden whitespace-nowrap cursor-pointer"
              >
                • {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-[var(--cream)] border-t border-[var(--line)] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.concierge_placeholder}
            className="flex-1 px-3 py-2 bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--rust)] font-mono-code"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 bg-[var(--ink)] hover:bg-[var(--olive)] disabled:opacity-40 text-[var(--cream)] transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
