import { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lightbulb, Lock } from 'lucide-react';
import type { Language, LogicGuideResponse, StudentProfile } from '../types/tutor';

interface LogicBuilderViewProps {
  profile: StudentProfile;
  selectedLanguage: Language;
  onOpenInPlayground: (code: string, lang: Language) => void;
  onLogActivity: (type: 'logic_session', title: string, detail: string, lang: Language) => void;
}

const SAMPLE_PROMPTS = [
  'Check whether a given positive integer is a palindrome without converting it to a string.',
  'Find the second largest unique number in an array of integers in a single pass.',
  'Print a centered pyramid of stars for N rows.',
  'Find the Greatest Common Divisor (GCD) of two numbers.',
  'Check if two words are anagrams of each other.',
];

export function LogicBuilderView({
  profile,
  selectedLanguage,
  onOpenInPlayground,
  onLogActivity,
}: LogicBuilderViewProps) {
  const [problemPrompt, setProblemPrompt] = useState(SAMPLE_PROMPTS[0]);
  const [studentAttempt, setStudentAttempt] = useState('');
  const [teachLogicOnly, setTeachLogicOnly] = useState(true);
  const [revealedHints, setRevealedHints] = useState(1);
  const [revealCode, setRevealCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guide, setGuide] = useState<LogicGuideResponse | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  async function requestLogicGuide(forceRevealCode = false) {
    if (!problemPrompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/logic-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemPrompt,
          language: selectedLanguage,
          teachLogicOnly,
          revealCode: forceRevealCode || !teachLogicOnly,
          studentAttempt,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate logic walkthrough.');
      setGuide(data as LogicGuideResponse);
      if (!forceRevealCode) {
        setRevealedHints(1);
        setRevealCode(!teachLogicOnly);
      } else {
        setRevealCode(true);
      }
      onLogActivity('logic_session', 'Logic Builder session', problemPrompt.slice(0, 120), selectedLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load logic guide.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-800 bg-[#0D162B] p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <p className="text-xs font-semibold text-indigo-300">Computational Thinking Studio</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Build Your Logic
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Learn how programmers think before touching syntax. Break down inputs, outputs, conditions, rough steps, and pseudocode with progressive hints.
          </p>
        </div>
        <div className="lg:col-span-4">
          <div className="h-32 overflow-hidden rounded-lg border border-slate-800 bg-[#080E1E]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/concept_logic_blueprint_1796757601578.jpg"
                alt="Algorithmic logic nodes and pathways"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Logic Decomposition Blueprint
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Problem Input & Mode Switch */}
      <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-5">
        <div>
          <p className="text-xs font-medium text-slate-400">Quick Problem Starters</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setProblemPrompt(sample)}
                className={`rounded-lg border px-3 py-1.5 text-xs transition-colors text-left cursor-pointer ${
                  problemPrompt === sample
                    ? 'border-indigo-500 bg-indigo-600/20 text-white'
                    : 'border-slate-800 bg-[#080E1E] text-slate-300 hover:border-slate-700'
                }`}
              >
                Problem {idx + 1}: {sample.slice(0, 44)}...
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <label htmlFor="logic-problem" className="block text-sm font-medium text-slate-200">
              Problem Statement
            </label>
            <textarea
              id="logic-problem"
              rows={4}
              value={problemPrompt}
              onChange={(e) => setProblemPrompt(e.target.value)}
              placeholder="Paste or describe any programming problem..."
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080E1E] p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="logic-attempt" className="block text-sm font-medium text-slate-200">
              Your Rough Logical Steps / Pseudocode (Optional)
            </label>
            <textarea
              id="logic-attempt"
              rows={4}
              value={studentAttempt}
              onChange={(e) => setStudentAttempt(e.target.value)}
              placeholder="Try writing your own steps in plain English first (e.g., 1. Read number n, 2. Repeat while n > 0...)"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080E1E] p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => setTeachLogicOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              teachLogicOnly
                ? 'border-indigo-500 bg-indigo-600/20 text-indigo-200'
                : 'border-slate-700 bg-[#080E1E] text-slate-300'
            }`}
          >
            {teachLogicOnly ? <Lock className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            Don&apos;t Give Me the Code. Teach Me the Logic: {teachLogicOnly ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => void requestLogicGuide(false)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Lightbulb className="h-4 w-4" />
            {loading ? 'Analyzing Logic...' : 'Walk Through Logic'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {guide && (
        <div className="space-y-6">
          {/* Steps 1 to 4: Understand, Input, Output, Conditions */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
              <p className="text-xs font-semibold text-indigo-300">1. Understand the Question</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{guide.understandQuestion}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
              <p className="text-xs font-semibold text-blue-300">2 & 3. Identify Input & Expected Output</p>
              <p className="mt-2 text-xs text-slate-400">Input:</p>
              <p className="text-sm text-slate-200">{guide.identifiedInput}</p>
              <p className="mt-3 text-xs text-slate-400">Expected Output:</p>
              <p className="text-sm text-slate-200">{guide.expectedOutput}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
            <p className="text-xs font-semibold text-indigo-300">4. Conditions & Edge Rules</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-200">
              {guide.conditions?.map((c, idx) => (
                <li key={idx}>· {c}</li>
              ))}
            </ul>
          </div>

          {/* Progressive Hints 1–4 */}
          <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-300">Progressive Hints</p>
                <p className="mt-1 text-xs text-slate-400">
                  Unlock one hint at a time when you want a gentle nudge without spoiling the whole solution.
                </p>
              </div>
              {revealedHints < (guide.hints?.length || 4) && (
                <button
                  type="button"
                  onClick={() => setRevealedHints((n) => n + 1)}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                >
                  Reveal Hint {revealedHints + 1}
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {(guide.hints || []).slice(0, revealedHints).map((h) => (
                <div key={h.level} className="rounded-lg border border-slate-800 bg-[#080E1E] p-4">
                  <p className="text-xs font-semibold text-amber-300">
                    Hint {h.level} · {h.label}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-200">{h.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Steps 5, 6, 7: Algorithm, Rough Logic, Pseudocode/Flowchart */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-indigo-300">5. Develop the Algorithm</p>
                <ol className="mt-2 space-y-2 text-sm text-slate-200">
                  {guide.algorithmSteps?.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono text-xs text-indigo-400 tabular-nums">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-slate-800 pt-4">
                <p className="text-xs font-semibold text-blue-300">6. Rough Logical Thinking</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                  {guide.roughLogic}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-indigo-300">7. Flowchart & Pseudocode</p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-800 bg-[#080E1E] p-4 font-mono text-xs leading-relaxed text-blue-200 whitespace-pre-wrap">
                  {guide.pseudocodeOrFlow}
                </pre>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">10. Cases to Test</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-300">
                  {guide.edgeCases?.map((ec, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>{ec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Steps 8 & 9: Code & Dry Run (Protected when "Teach Me the Logic" is ON) */}
          <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-indigo-300">
                  8 & 9. Convert Logic Into {selectedLanguage} Code & Dry Run
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {revealCode && guide.solutionCode
                    ? 'Compare this implementation against your own logical steps.'
                    : 'Code is hidden while "Teach Me the Logic" is enabled. Try writing it yourself first, or reveal when ready.'}
                </p>
              </div>

              {(!revealCode || !guide.solutionCode) && (
                <button
                  type="button"
                  onClick={() => void requestLogicGuide(true)}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/50 bg-indigo-600/20 px-4 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/30 cursor-pointer"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Reveal Complete {selectedLanguage} Solution
                </button>
              )}
            </div>

            {revealCode && guide.solutionCode && (
              <div className="mt-4 space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenInPlayground(guide.solutionCode || '', selectedLanguage)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                  >
                    Run in Code Playground
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080E1E] p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {guide.solutionCode}
                </pre>

                {guide.dryRun && guide.dryRun.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#080E1E] text-slate-400">
                        <tr>
                          <th className="px-4 py-2">Step</th>
                          <th className="px-4 py-2">Line</th>
                          <th className="px-4 py-2">Variables</th>
                          <th className="px-4 py-2">Explanation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 bg-[#0A1124]">
                        {guide.dryRun.map((d) => (
                          <tr key={d.stepNumber}>
                            <td className="px-4 py-2.5 font-mono text-indigo-300 tabular-nums">{d.stepNumber}</td>
                            <td className="px-4 py-2.5 font-mono text-slate-200">{d.line}</td>
                            <td className="px-4 py-2.5 font-mono text-blue-300">{d.variables}</td>
                            <td className="px-4 py-2.5 text-slate-300">{d.explanation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
