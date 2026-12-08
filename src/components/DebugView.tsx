import { useEffect, useState } from 'react';
import { Bug, CheckCircle2, HelpCircle, Search, Wrench } from 'lucide-react';
import type { DebugAnalysis, Language, StudentProfile } from '../types/tutor';
import { CodeEditor } from './CodeEditor';

interface DebugViewProps {
  profile: StudentProfile;
  selectedLanguage: Language;
  initialCode?: string | null;
  initialError?: string | null;
  onChangeLanguage: (lang: Language) => void;
  onOpenInPlayground: (code: string, lang: Language) => void;
  onLogActivity: (type: 'debug_session', title: string, detail: string, lang: Language) => void;
}

const BUGGY_SAMPLES: Record<Language, string> = {
  Java: `public class Main {\n  public static void main(String[] args) {\n    int[] nums = {10, 20, 30, 40};\n    int sum = 0;\n    for (int i = 0; i <= nums.length; i++) {\n      sum += nums[i];\n    }\n    System.out.println("Average = " + sum / nums.length);\n  }\n}`,
  Python: `def is_palindrome(n):\n    rev = 0\n    while n > 0:\n        digit = n % 10\n        rev = rev * 10 + digit\n        n = n // 10\n    return rev == n\n\nprint(is_palindrome(121))`,
  C: `#include <stdio.h>\n\nint main() {\n  int n = 5, fact = 0;\n  for (int i = 1; i <= n; i++) {\n    fact = fact * i;\n  }\n  printf("Factorial = %d\\n", fact);\n  return 0;\n}`,
  'C++': `#include <iostream>\nusing namespace std;\n\nint main() {\n  int a = 10, b = 20;\n  if (a = b) {\n    cout << "Equal" << endl;\n  }\n  return 0;\n}`,
  JavaScript: `function findMax(arr) {\n  let max = 0;\n  for (let i = 0; i < arr.length; i++) {\n    if (arr[i] > max) max = arr[i];\n  }\n  return max;\n}\nconsole.log(findMax([-12, -5, -9]));`,
};

const LANGUAGES: Language[] = ['Java', 'Python', 'C', 'C++', 'JavaScript'];

export function DebugView({
  profile,
  selectedLanguage,
  initialCode,
  initialError,
  onChangeLanguage,
  onOpenInPlayground,
  onLogActivity,
}: DebugViewProps) {
  const [code, setCode] = useState(initialCode || BUGGY_SAMPLES[selectedLanguage]);
  const [compilerError, setCompilerError] = useState(initialError || '');
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<'find' | 'explain' | 'fix' | 'hint' | null>(null);
  const [analysis, setAnalysis] = useState<DebugAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
    }
    if (initialError) {
      setCompilerError(initialError);
    }
  }, [initialCode, initialError]);

  async function runDebug(mode: 'find' | 'explain' | 'fix' | 'hint') {
    if (!code.trim()) {
      setError('Please paste or write some code first.');
      return;
    }
    setActiveMode(mode);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/debug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language: selectedLanguage,
          mode,
          compilerError,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Debugging analysis failed.');
      setAnalysis(data as DebugAnalysis);
      onLogActivity('debug_session', `Debugged ${selectedLanguage} code (${mode})`, (data as DebugAnalysis).errorType || 'Code review', selectedLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Debug My Code</h1>
          <p className="mt-1 text-sm text-slate-300">
            Paste your code and choose whether you want a hint first, an explanation of the root cause, or the simplest fix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Language for debugging"
            value={selectedLanguage}
            onChange={(e) => {
              const lang = e.target.value as Language;
              onChangeLanguage(lang);
              setCode(BUGGY_SAMPLES[lang]);
              setAnalysis(null);
            }}
            className="rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2 text-xs font-semibold text-indigo-200 focus:border-indigo-500 focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setCode(BUGGY_SAMPLES[selectedLanguage]);
              setCompilerError('');
              setAnalysis(null);
            }}
            className="rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            Load Sample Bug
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Code & Action Buttons */}
        <div className="lg:col-span-6 space-y-4">
          <CodeEditor value={code} onChange={setCode} language={selectedLanguage} minHeight="320px" />

          <div>
            <label htmlFor="debug-err-input" className="block text-xs font-medium text-slate-300">
              Compiler or Runtime Error Output (Optional)
            </label>
            <textarea
              id="debug-err-input"
              rows={2}
              value={compilerError}
              onChange={(e) => setCompilerError(e.target.value)}
              placeholder="Paste any error message you saw..."
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#0D162B] p-3 font-mono text-xs text-rose-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void runDebug('hint')}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-60 cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              Don&apos;t Fix It Yet. Give Me a Hint.
            </button>
            <button
              type="button"
              onClick={() => void runDebug('find')}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2.5 text-xs font-semibold text-slate-100 hover:border-indigo-500 disabled:opacity-60 cursor-pointer"
            >
              <Search className="h-4 w-4 text-blue-400" />
              Find the Error
            </button>
            <button
              type="button"
              onClick={() => void runDebug('explain')}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2.5 text-xs font-semibold text-slate-100 hover:border-indigo-500 disabled:opacity-60 cursor-pointer"
            >
              <Bug className="h-4 w-4 text-indigo-400" />
              Explain the Error
            </button>
            <button
              type="button"
              onClick={() => void runDebug('fix')}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
            >
              <Wrench className="h-4 w-4" />
              Fix My Code
            </button>
          </div>
        </div>

        {/* Right: Structured AI Debug Report */}
        <div className="lg:col-span-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
              {error}
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-3">
              <div className="h-5 w-1/3 animate-pulse rounded bg-slate-800" />
              <div className="h-24 w-full animate-pulse rounded bg-slate-800/70" />
              <p className="text-xs text-slate-400">Tracing lines and checking variable state...</p>
            </div>
          )}

          {!loading && !analysis && (
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-8 text-center">
              <Bug className="mx-auto h-8 w-8 text-indigo-400" />
              <h2 className="mt-3 font-display text-lg font-semibold text-white">
                Understand Mistakes, Not Just Patches
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Choose &ldquo;Give Me a Hint&rdquo; to spot the bug yourself, or select Find, Explain, or Fix for a full dry-run trace.
              </p>
            </div>
          )}

          {!loading && analysis && (
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-semibold text-indigo-300">
                    {analysis.errorType}
                    {analysis.relevantLine ? ` · Line ${analysis.relevantLine}` : ''}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">
                    {analysis.summary}
                  </h2>
                </div>
                <CheckCircle2 className="h-5 w-5 text-indigo-400" />
              </div>

              <div>
                <p className="text-xs font-semibold text-amber-300">Guiding Hint</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{analysis.hint}</p>
              </div>

              {activeMode !== 'hint' && (
                <>
                  <div>
                    <p className="text-xs font-semibold text-blue-300">Why This Error Occurs</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {analysis.whyItOccurs}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-emerald-300">Simplest Correction</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {analysis.simplestCorrection}
                    </p>
                  </div>
                </>
              )}

              {activeMode === 'fix' && analysis.correctedCode && (
                <div className="space-y-2 border-t border-slate-800 pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-indigo-300">Corrected {selectedLanguage} Code</p>
                    <button
                      type="button"
                      onClick={() => onOpenInPlayground(analysis.correctedCode || '', selectedLanguage)}
                      className="text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                    >
                      Test in Playground
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080E1E] p-3.5 font-mono text-xs text-slate-100">
                    {analysis.correctedCode}
                  </pre>
                  {analysis.correctedExplanation && (
                    <p className="text-xs leading-relaxed text-slate-300">
                      {analysis.correctedExplanation}
                    </p>
                  )}
                </div>
              )}

              {activeMode !== 'hint' && analysis.dryRun && analysis.dryRun.length > 0 && (
                <div className="border-t border-slate-800 pt-4">
                  <p className="mb-2 text-xs font-semibold text-slate-300">Dry Run Trace</p>
                  <div className="overflow-x-auto rounded-lg border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#080E1E] text-slate-400">
                        <tr>
                          <th className="px-3 py-2">Step</th>
                          <th className="px-3 py-2">Line</th>
                          <th className="px-3 py-2">Variables</th>
                          <th className="px-3 py-2">Trace</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 bg-[#0A1124]">
                        {analysis.dryRun.map((d) => (
                          <tr key={d.stepNumber}>
                            <td className="px-3 py-2 font-mono text-indigo-300 tabular-nums">{d.stepNumber}</td>
                            <td className="px-3 py-2 font-mono text-slate-200">{d.line}</td>
                            <td className="px-3 py-2 font-mono text-blue-300">{d.variables}</td>
                            <td className="px-3 py-2 text-slate-300">{d.explanation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
