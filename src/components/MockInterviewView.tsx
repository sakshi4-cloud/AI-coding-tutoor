import { useState } from 'react';
import { Award, CheckCircle2, Play, Send, UserCheck } from 'lucide-react';
import type { InterviewTurnResponse, Language, StudentProfile } from '../types/tutor';
import { CodeEditor } from './CodeEditor';

interface MockInterviewViewProps {
  profile: StudentProfile;
  selectedLanguage: Language;
  onLogActivity: (type: 'interview_completed', title: string, detail: string, lang: Language) => void;
}

const TOPICS = [
  'Loops & Number Problems',
  'Arrays & Searching',
  'Strings & Frequency',
  'Object-Oriented Design',
  'Mixed Fundamentals',
];

export function MockInterviewView({
  profile,
  selectedLanguage,
  onLogActivity,
}: MockInterviewViewProps) {
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    profile.experienceLevel === 'Complete Beginner' || profile.experienceLevel === 'Beginner'
      ? 'Beginner'
      : profile.experienceLevel
  );
  const [topicFocus, setTopicFocus] = useState(TOPICS[0]);
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<InterviewTurnResponse['phase']>('clarify');
  const [problemTitle, setProblemTitle] = useState('');
  const [problemPrompt, setProblemPrompt] = useState('');
  const [sampleIO, setSampleIO] = useState<{ input: string; output: string }>({ input: '', output: '' });
  const [history, setHistory] = useState<{ role: 'user' | 'interviewer'; content: string }[]>([]);
  const [replyInput, setReplyInput] = useState('');
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<InterviewTurnResponse['feedback'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startInterview() {
    setLoading(true);
    setError(null);
    setFeedback(null);
    setHistory([]);
    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          difficulty,
          topicFocus,
          language: selectedLanguage,
          profile,
        }),
      });
      const data = (await res.json()) as InterviewTurnResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not start interview.');

      setStarted(true);
      setPhase(data.phase || 'approach');
      setProblemTitle(data.problemTitle || 'Coding Interview Question');
      setProblemPrompt(data.problemPrompt || '');
      setSampleIO({ input: data.sampleInput || '', output: data.sampleOutput || '' });
      setHistory([{ role: 'interviewer', content: data.interviewerMessage }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start interview.');
    } finally {
      setLoading(false);
    }
  }

  async function sendTurn(action: 'turn' | 'finish') {
    if (action === 'turn' && !replyInput.trim()) return;
    setLoading(true);
    setError(null);

    const nextHistory =
      action === 'turn'
        ? [...history, { role: 'user' as const, content: replyInput.trim() }]
        : history;

    if (action === 'turn') {
      setHistory(nextHistory);
      setReplyInput('');
    }

    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          difficulty,
          topicFocus,
          language: selectedLanguage,
          history: nextHistory,
          codeSubmission: code,
          profile,
        }),
      });
      const data = (await res.json()) as InterviewTurnResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Interview response failed.');

      setPhase(data.phase || (action === 'finish' ? 'completed' : 'coding'));
      setHistory((prev) => [...prev, { role: 'interviewer', content: data.interviewerMessage }]);
      if (action === 'finish' && data.feedback) {
        setFeedback(data.feedback);
        onLogActivity(
          'interview_completed',
          `Mock Interview: ${problemTitle || topicFocus}`,
          data.feedback.readinessLevel || difficulty,
          selectedLanguage
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Interview turn failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Mock Coding Interview
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Practice explaining your approach out loud, handling edge cases, and writing clean code under calm interviewer guidance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Interview difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
            className="rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            aria-label="Interview topic focus"
            value={topicFocus}
            onChange={(e) => setTopicFocus(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void startInterview()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            {started ? 'New Interview' : 'Start Interview'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {!started && !loading && (
        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-10 text-center">
          <UserCheck className="mx-auto h-9 w-9 text-indigo-400" />
          <h2 className="mt-4 font-display text-xl font-semibold text-white">
            Ready to Practice Your Interview Thinking?
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300">
            Your AI interviewer will present one tailored {difficulty.toLowerCase()} question in {selectedLanguage}, discuss your approach first, and give constructive feedback on clarity and complexity.
          </p>
          <button
            type="button"
            onClick={() => void startInterview()}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer"
          >
            Begin Mock Interview
          </button>
        </div>
      )}

      {started && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Prompt & Interviewer Chat */}
          <div className="lg:col-span-6 space-y-4">
            {problemPrompt && (
              <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-2">
                <p className="text-xs font-semibold text-indigo-300">
                  Phase: {phase} · {difficulty} · {selectedLanguage}
                </p>
                <h2 className="font-display text-lg font-bold text-white">{problemTitle}</h2>
                <p className="text-sm leading-relaxed text-slate-200">{problemPrompt}</p>
                {(sampleIO.input || sampleIO.output) && (
                  <p className="pt-2 font-mono text-xs text-slate-400">
                    Sample: {sampleIO.input} → {sampleIO.output}
                  </p>
                )}
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-4">
              <div className="max-h-[340px] space-y-3 overflow-y-auto pr-1">
                {history.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border p-3.5 text-sm ${
                      m.role === 'user'
                        ? 'border-indigo-500/40 bg-indigo-600/15 text-slate-100'
                        : 'border-slate-800 bg-[#080E1E] text-slate-200'
                    }`}
                  >
                    <p className="text-xs font-semibold text-indigo-300">
                      {m.role === 'user' ? profile.name : 'Interviewer'}
                    </p>
                    <p className="mt-1 leading-relaxed whitespace-pre-line">{m.content}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendTurn('turn');
                }}
                className="flex gap-2 border-t border-slate-800 pt-3"
              >
                <input
                  type="text"
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  placeholder="Explain your approach, answer follow-ups, or ask to clarify..."
                  className="flex-1 rounded-lg border border-slate-700 bg-[#080E1E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !replyInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Reply
                </button>
              </form>
            </div>
          </div>

          {/* Right: Live Code Editor & Final Evaluation */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-300">
                  Candidate Whiteboard Code ({selectedLanguage})
                </p>
                <button
                  type="button"
                  onClick={() => void sendTurn('finish')}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5" />
                  Finish & Get Evaluation
                </button>
              </div>
              <CodeEditor value={code} onChange={setCode} language={selectedLanguage} minHeight="320px" />
            </div>

            {feedback && (
              <div className="rounded-xl border border-indigo-500/40 bg-[#0D162B] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-white">Interview Evaluation</h3>
                  <span className="text-xs font-semibold text-emerald-400">
                    {feedback.readinessLevel}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-300">Strengths</p>
                  <ul className="mt-1.5 space-y-1 text-sm text-slate-200">
                    {feedback.strengths?.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-300">Areas to Strengthen</p>
                  <ul className="mt-1.5 space-y-1 text-sm text-slate-300">
                    {feedback.improvements?.map((imp, i) => (
                      <li key={i}>· {imp}</li>
                    ))}
                  </ul>
                </div>
                <p className="border-t border-slate-800 pt-3 text-xs text-slate-300">
                  Complexity Note: {feedback.complexityNote}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
