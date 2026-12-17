import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bot, Send, X } from 'lucide-react';
import { askBotApi } from '../api/public.api';
import { useLanguage } from '../context/LanguageContext';

const INITIAL_CHIPS = ['NF-2026-000041', 'Koramangala stats', 'SLA deadlines', 'Civic ideas'];

/**
 * Floating bilingual NammaBot assistant for ticket lookup, ward stats, and civic ideas.
 */
export default function CivicBotWidget() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Namaskara! Ask me about any Ticket ID (e.g. NF-2026-000041), ward performance, SLA deadlines, or civic improvement ideas.',
      suggestions: INITIAL_CHIPS,
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = String(textToSend || '').trim();
    if (!query || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setSending(true);

    try {
      const res = await askBotApi({ message: query, lang });
      const data = res.data?.data || {};
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: data.reply || 'Sorry, I could not process that.',
          link: data.link || null,
          suggestions: data.suggestions || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Could not reach NammaBot right now. Please try again.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 print:hidden">
      {open ? (
        <div
          role="dialog"
          aria-label="NammaBot Civic Assistant"
          className="w-[21rem] sm:w-96 mi-surface border border-[var(--rule-strong)] shadow-2xl flex flex-col max-h-[30rem]"
        >
          <div className="flex items-center justify-between px-4 py-3 bg-ink text-paper border-b border-[var(--rule)]">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#e8481f]" />
              <span className="font-mono-label text-xs tracking-wider">
                {lang === 'kn' ? 'ನಮ್ಮ ಬಾಟ್ · CIVIC AI' : 'NAMMABOT · CIVIC AI'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close NammaBot"
              className="p-1 text-paper/75 hover:text-paper"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-paper text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3 py-2 text-xs leading-relaxed border ${
                    m.role === 'user'
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper-2 text-ink border-[var(--rule)]'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.link && (
                    <Link
                      to={m.link}
                      onClick={() => setOpen(false)}
                      className="mt-1.5 inline-flex items-center gap-1 font-mono-label text-[10px] text-accent-ink hover:underline"
                    >
                      Open page <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>

                {m.role === 'bot' && m.suggestions?.length > 0 && idx === messages.length - 1 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.suggestions.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => void sendMessage(chip)}
                        className="px-2 py-1 text-[10px] font-mono border border-[var(--rule)] bg-paper hover:bg-paper-2 text-ink-2 hover:text-ink transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="font-mono-label text-[10px] text-ink-3">Thinking...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-2.5 border-t border-[var(--rule)] bg-paper-2 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'kn' ? 'ಟಿಕೆಟ್ ID ಅಥವಾ ಸಲಹೆ ಕೇಳಿ...' : 'Ask ticket ID, ward, or idea...'}
              className="flex-1 px-3 py-1.5 text-xs mi-input"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="px-3 py-1.5 text-xs mi-btn-primary disabled:opacity-50 inline-flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open NammaBot"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold mi-btn-primary shadow-lg"
        >
          <Bot className="w-4 h-4" />
          <span>{lang === 'kn' ? 'ನಮ್ಮ ಬಾಟ್' : 'Ask NammaBot'}</span>
        </button>
      )}
    </div>
  );
}
