import { useState } from 'react';
import { ArrowRight, MessageSquare, Send } from 'lucide-react';
import type { DoubtMessage, Language, StudentProfile } from '../types/tutor';

interface DoubtSolverViewProps {
  profile: StudentProfile;
  selectedLanguage: Language;
  onOpenInPlayground: (code: string, lang: Language) => void;
  onLogActivity: (type: 'doubt_asked', title: string, detail: string, lang: Language) => void;
}

const STARTER_DOUBTS = [
  'Why do arrays start at index 0 instead of 1?',
  'What is the difference between = and ==?',
  'When should I choose a while loop instead of a for loop?',
  'How do parameters and return values actually pass data?',
];

export function DoubtSolverView({
  profile,
  selectedLanguage,
  onOpenInPlayground,
  onLogActivity,
}: DoubtSolverViewProps) {
  const [messages, setMessages] = useState<DoubtMessage[]>([
    {
      id: 'welcome-doubt',
      role: 'tutor',
      content: `Hi ${profile.name}! Ask me any programming doubt—even if it feels basic. I will explain it in simple words tailored to your ${profile.experienceLevel} level in ${selectedLanguage}.`,
      followUpSuggestions: STARTER_DOUBTS.slice(0, 3),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emblemFailed, setEmblemFailed] = useState(false);

  async function askQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: DoubtMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          language: selectedLanguage,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not answer your doubt.');

      const tutorMsg: DoubtMessage = {
        id: `t_${Date.now()}`,
        role: 'tutor',
        content: data.answer || '',
        codeSnippet: data.codeSnippet || '',
        followUpSuggestions: Array.isArray(data.followUpSuggestions) ? data.followUpSuggestions : [],
      };
      setMessages((prev) => [...prev, tutorMsg]);
      onLogActivity('doubt_asked', trimmed.slice(0, 120), 'Answered by AI Doubt Solver', selectedLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0D162B] p-5">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 overflow-hidden rounded-lg border border-slate-700 bg-[#080E1E] shrink-0">
            {!emblemFailed ? (
              <img
                src="/src/assets/images/mentor_emblem_1796757603028.jpg"
                alt="AI Programming Mentor"
                referrerPolicy="no-referrer"
                onError={() => setEmblemFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <MessageSquare className="h-6 w-6 text-indigo-400" />
              </div>
            )}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">AI Doubt Solver</h1>
            <p className="text-sm text-slate-300">
              Patient, clear answers for conceptual doubts, syntax confusion, or tricky errors.
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-indigo-300">
          Tailored for {profile.experienceLevel} · {selectedLanguage}
        </span>
      </div>

      {/* Starter Questions */}
      <div className="flex flex-wrap gap-2">
        {STARTER_DOUBTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void askQuestion(q)}
            className="rounded-lg border border-slate-800 bg-[#0D162B] px-3 py-1.5 text-xs text-slate-300 hover:border-indigo-500/60 hover:text-white transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-5">
        <div className="max-h-[52vh] space-y-4 overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-4 ${
                msg.role === 'user'
                  ? 'ml-auto max-w-2xl border-indigo-500/40 bg-indigo-600/15'
                  : 'mr-auto max-w-3xl border-slate-800 bg-[#080E1E]'
              }`}
            >
              <p className="text-xs font-semibold text-indigo-300">
                {msg.role === 'user' ? profile.name : 'AI Code Tutor'}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-100 whitespace-pre-line">
                {msg.content}
              </p>

              {msg.codeSnippet && (
                <div className="mt-3 space-y-2">
                  <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0A1124] p-3 font-mono text-xs text-blue-200">
                    {msg.codeSnippet}
                  </pre>
                  <button
                    type="button"
                    onClick={() => onOpenInPlayground(msg.codeSnippet || '', selectedLanguage)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                  >
                    Try snippet in Playground
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                  {msg.followUpSuggestions.map((sug, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => void askQuestion(sug)}
                      className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-indigo-500 hover:text-white cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="max-w-md rounded-xl border border-slate-800 bg-[#080E1E] p-4 text-xs text-slate-400">
              Thinking through the clearest explanation for you...
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askQuestion(input);
          }}
          className="flex gap-3 border-t border-slate-800 pt-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about loops, arrays, OOP, recursion, or an error..."
            className="flex-1 rounded-lg border border-slate-700 bg-[#080E1E] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
