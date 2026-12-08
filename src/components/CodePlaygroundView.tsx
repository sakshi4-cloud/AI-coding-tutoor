import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  Play,
  RotateCcw,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  CodeExecutionResult,
  Language,
  PracticeProblem,
} from '../types/tutor';
import { PRACTICE_PROBLEMS } from '../data/practiceProblems';
import { loadLocalDraft, savePlaygroundDraft } from '../lib/tutorStorage';
import { CodeEditor } from './CodeEditor';

interface CodePlaygroundViewProps {
  selectedLanguage: Language;
  activeProblem: PracticeProblem | null;
  injectedCode: string | null;
  onChangeLanguage: (lang: Language) => void;
  onSelectProblem: (problem: PracticeProblem | null) => void;
  onRecordExecution: (problemId: string | null, passedAll: boolean, language: Language) => void;
  onDebugCode: (code: string, language: Language, compilerError?: string) => void;
}

const LANGUAGES: Language[] = ['Java', 'Python', 'C', 'C++', 'JavaScript'];

const SANDBOX_STARTER: Record<Language, string> = {
  Java: `public class Main {\n  public static void main(String[] args) {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) {\n      sum += i;\n    }\n    System.out.println("Sum 1..5 = " + sum);\n  }\n}`,
  Python: `total = 0\nfor i in range(1, 6):\n    total += i\nprint("Sum 1..5 =", total)`,
  C: `#include <stdio.h>\n\nint main() {\n  int sum = 0;\n  for (int i = 1; i <= 5; i++) {\n    sum += i;\n  }\n  printf("Sum 1..5 = %d\\n", sum);\n  return 0;\n}`,
  'C++': `#include <iostream>\nusing namespace std;\n\nint main() {\n  int sum = 0;\n  for (int i = 1; i <= 5; i++) {\n    sum += i;\n  }\n  cout << "Sum 1..5 = " << sum << endl;\n  return 0;\n}`,
  JavaScript: `let sum = 0;\nfor (let i = 1; i <= 5; i++) {\n  sum += i;\n}\nconsole.log("Sum 1..5 =", sum);`,
};

export function CodePlaygroundView({
  selectedLanguage,
  activeProblem,
  injectedCode,
  onChangeLanguage,
  onSelectProblem,
  onRecordExecution,
  onDebugCode,
}: CodePlaygroundViewProps) {
  const draftKey = activeProblem ? `problem_${activeProblem.id}` : 'sandbox';
  const [code, setCode] = useState<string>(() => {
    if (injectedCode) return injectedCode;
    const saved = loadLocalDraft(`${draftKey}_${selectedLanguage}`);
    if (saved !== null) return saved;
    return activeProblem ? activeProblem.starterCode[selectedLanguage] : SANDBOX_STARTER[selectedLanguage];
  });
  const [customStdin, setCustomStdin] = useState(activeProblem?.sampleInput || '');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CodeExecutionResult | null>(null);

  useEffect(() => {
    if (injectedCode !== null) {
      setCode(injectedCode);
      setResult(null);
      return;
    }
    const saved = loadLocalDraft(`${draftKey}_${selectedLanguage}`);
    if (saved !== null) {
      setCode(saved);
    } else {
      setCode(activeProblem ? activeProblem.starterCode[selectedLanguage] : SANDBOX_STARTER[selectedLanguage]);
    }
    setCustomStdin(activeProblem?.sampleInput || '');
    setResult(null);
  }, [activeProblem?.id, selectedLanguage, injectedCode]);

  function handleCodeChange(next: string) {
    setCode(next);
    void savePlaygroundDraft(draftKey, selectedLanguage, next);
  }

  function handleReset() {
    const starter = activeProblem ? activeProblem.starterCode[selectedLanguage] : SANDBOX_STARTER[selectedLanguage];
    setCode(starter);
    void savePlaygroundDraft(draftKey, selectedLanguage, starter);
    setResult(null);
  }

  function handleClear() {
    setCode('');
    void savePlaygroundDraft(draftKey, selectedLanguage, '');
    setResult(null);
  }

  async function handleRunCode() {
    setRunning(true);
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          code,
          stdin: customStdin,
        }),
      });
      const data = (await res.json()) as CodeExecutionResult;
      setResult(data);
      onRecordExecution(activeProblem?.id || null, false, selectedLanguage);
    } catch (err) {
      setResult({
        status: 'runtime_error',
        language: selectedLanguage,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Execution request failed.',
        executionTimeMs: 0,
      });
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmitSolution() {
    if (!activeProblem) {
      await handleRunCode();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          code,
          testCases: activeProblem.testCases,
        }),
      });
      const data = (await res.json()) as CodeExecutionResult;
      setResult(data);
      onRecordExecution(activeProblem.id, Boolean(data.allPassed), selectedLanguage);
    } catch (err) {
      setResult({
        status: 'runtime_error',
        language: selectedLanguage,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Submission check failed.',
        executionTimeMs: 0,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Code Playground</h1>
          <p className="mt-1 text-xs text-slate-400">
            Real execution environment for Python, C, C++, and JavaScript (3s runtime cap).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Choose problem or sandbox"
            value={activeProblem?.id || 'sandbox'}
            onChange={(e) => {
              const id = e.target.value;
              if (id === 'sandbox') {
                onSelectProblem(null);
              } else {
                const found = PRACTICE_PROBLEMS.find((p) => p.id === id) || null;
                onSelectProblem(found);
              }
            }}
            className="rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="sandbox">Free Coding Sandbox</option>
            {PRACTICE_PROBLEMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>

          <select
            aria-label="Select programming language"
            value={selectedLanguage}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            className="rounded-lg border border-slate-700 bg-[#0D162B] px-3 py-2 text-xs font-semibold text-indigo-200 focus:border-indigo-500 focus:outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Left Panel (Problem Info) + Right Panel (Code Editor) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT PANEL */}
        <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-4">
          {activeProblem ? (
            <>
              <div>
                <p className="text-xs font-medium text-indigo-300">
                  {activeProblem.difficulty} · {activeProblem.category}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  {activeProblem.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {activeProblem.statement}
                </p>
              </div>

              <div className="space-y-3 border-t border-slate-800 pt-4 text-xs">
                <div>
                  <p className="font-semibold text-slate-300">Input Format</p>
                  <p className="mt-1 text-slate-400">{activeProblem.inputFormat}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-300">Expected Output</p>
                  <p className="mt-1 text-slate-400">{activeProblem.outputFormat}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-300">Constraints</p>
                  <p className="mt-1 font-mono text-slate-300">{activeProblem.constraints}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-300">Sample Input</p>
                  <pre className="mt-1.5 rounded-lg border border-slate-800 bg-[#080E1E] p-3 font-mono text-xs text-slate-200 whitespace-pre-wrap">
                    {activeProblem.sampleInput}
                  </pre>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-300">Sample Output</p>
                  <pre className="mt-1.5 rounded-lg border border-slate-800 bg-[#080E1E] p-3 font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                    {activeProblem.sampleOutput}
                  </pre>
                </div>
              </div>
            </>
          ) : (
            <div>
              <p className="text-xs font-medium text-indigo-300">Free Coding Sandbox</p>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                Experiment Freely in {selectedLanguage}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Test small loops, practice dry runs, or experiment with algorithms. Provide any custom standard input below before running.
              </p>
            </div>
          )}

          <div className="border-t border-slate-800 pt-4">
            <label htmlFor="custom-stdin" className="block text-xs font-semibold text-slate-300">
              Custom Program Input (stdin)
            </label>
            <textarea
              id="custom-stdin"
              rows={3}
              value={customStdin}
              onChange={(e) => setCustomStdin(e.target.value)}
              placeholder="Enter input values here..."
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#080E1E] p-3 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="lg:col-span-7 flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Editor · {selectedLanguage}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Code
              </button>
              <button
                type="button"
                onClick={() => void handleRunCode()}
                disabled={running || submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                {running ? 'Running...' : 'Run Code'}
              </button>
              {activeProblem && (
                <button
                  type="button"
                  onClick={() => void handleSubmitSolution()}
                  disabled={running || submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Testing...' : 'Submit Solution'}
                </button>
              )}
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={handleCodeChange}
            language={selectedLanguage}
            minHeight="360px"
          />
        </section>
      </div>

      {/* BOTTOM PANEL: Compilation Status, Program Output, Errors, Test Results */}
      <section className="rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-base font-semibold text-white">Execution Console</h2>
            {result && (
              <span className="text-xs font-medium text-slate-300 tabular-nums">
                Status: {result.status.replace('_', ' ')} · Time: {result.executionTimeMs}ms
              </span>
            )}
          </div>

          {result && (result.status === 'compile_error' || result.status === 'runtime_error') && (
            <button
              type="button"
              onClick={() => onDebugCode(code, selectedLanguage, result.stderr)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/50 bg-indigo-600/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/30 cursor-pointer"
            >
              <Bug className="h-3.5 w-3.5" />
              Debug This Error with AI
            </button>
          )}
        </div>

        {!result && (
          <p className="text-xs text-slate-400">
            Click Run Code to execute against your custom input, or Submit Solution to verify all public and hidden test cases.
          </p>
        )}

        {result && result.status === 'runtime_unavailable' && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">Live {result.language} Runtime Not Available in Container</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-100/90">{result.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('Python')}
                  className="rounded-md bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/30 cursor-pointer"
                >
                  Switch to Python (Live)
                </button>
                <button
                  type="button"
                  onClick={() => onDebugCode(code, selectedLanguage)}
                  className="rounded-md border border-amber-400/40 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/20 cursor-pointer"
                >
                  Analyze Java Code with AI Tutor
                </button>
              </div>
            </div>
          </div>
        )}

        {result && result.status !== 'runtime_unavailable' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-300">Program Output (stdout)</p>
              <pre className="mt-1.5 min-h-[90px] rounded-lg border border-slate-800 bg-[#080E1E] p-3 font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                {result.stdout || '(No standard output)'}
              </pre>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-300">Compiler & Runtime Messages (stderr)</p>
              <pre className="mt-1.5 min-h-[90px] rounded-lg border border-slate-800 bg-[#080E1E] p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap">
                {result.stderr || '(No errors)'}
              </pre>
            </div>
          </div>
        )}

        {result?.testResults && result.testResults.length > 0 && (
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <div className="flex items-center gap-2">
              {result.allPassed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-400" />
              )}
              <p className="text-sm font-semibold text-white">
                {result.allPassed
                  ? `All ${result.testResults.length} test cases passed!`
                  : `${result.testResults.filter((t) => t.passed).length} of ${result.testResults.length} test cases passed`}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {result.testResults.map((tc) => (
                <div
                  key={tc.index}
                  className="rounded-lg border border-slate-800 bg-[#080E1E] p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">
                      Test Case {tc.index} {tc.isHidden ? '(Hidden)' : ''}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        tc.passed ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tc.passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {tc.passed ? 'Passed' : 'Failed'}
                    </span>
                  </div>
                  <p className="text-slate-400">
                    Input: <code className="font-mono text-slate-200">{tc.input.trim()}</code>
                  </p>
                  <p className="text-slate-400">
                    Expected: <code className="font-mono text-emerald-300">{tc.expectedOutput}</code>
                  </p>
                  <p className="text-slate-400">
                    Actual: <code className="font-mono text-blue-300">{tc.actualOutput || '(empty)'}</code>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
