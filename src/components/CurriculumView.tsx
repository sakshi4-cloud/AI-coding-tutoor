import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  CodeExecutionResult,
  CurriculumTopic,
  Language,
  LessonEvaluation,
  StudentProfile,
  TaughtLesson,
} from '../types/tutor';
import { getCurriculumForLanguage } from '../data/curriculum';
import { CodeEditor } from './CodeEditor';

interface CurriculumViewProps {
  profile: StudentProfile;
  selectedLanguage: Language;
  initialTopic: CurriculumTopic | null;
  onChangeLanguage: (lang: Language) => void;
  onToggleTopicComplete: (topicId: string) => void;
  onOpenInPlayground: (code: string, lang: Language) => void;
  onLogActivity: (type: 'lesson_completed' | 'code_executed', title: string, detail: string, lang: Language) => void;
}

const LANGUAGES: Language[] = ['Java', 'Python', 'C', 'C++', 'JavaScript'];

export function CurriculumView({
  profile,
  selectedLanguage,
  initialTopic,
  onChangeLanguage,
  onToggleTopicComplete,
  onOpenInPlayground,
  onLogActivity,
}: CurriculumViewProps) {
  const levels = getCurriculumForLanguage(selectedLanguage);
  const [activeTopic, setActiveTopic] = useState<CurriculumTopic>(
    initialTopic || levels[0].topics[0]
  );
  const [lesson, setLesson] = useState<TaughtLesson | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);

  const [dryRunStepIndex, setDryRunStepIndex] = useState(0);
  const [practiceCode, setPracticeCode] = useState('');
  const [practiceExecResult, setPracticeExecResult] = useState<CodeExecutionResult | null>(null);
  const [runningPractice, setRunningPractice] = useState(false);
  const [evaluation, setEvaluation] = useState<LessonEvaluation | null>(null);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setActiveTopic(initialTopic);
      void loadTopicLesson(initialTopic, selectedLanguage);
    }
  }, [initialTopic]);

  async function loadTopicLesson(topic: CurriculumTopic, lang: Language) {
    setActiveTopic(topic);
    setLoadingLesson(true);
    setLessonError(null);
    setEvaluation(null);
    setPracticeExecResult(null);
    setDryRunStepIndex(0);

    try {
      const res = await fetch('/api/ai/teach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: topic.title,
          levelTitle: topic.levelTitle,
          language: lang,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate lesson.');
      }
      const typed = data as TaughtLesson;
      setLesson(typed);
      setPracticeCode(typed.practiceStarterCode || '');
      setDryRunStepIndex(typed.dryRun?.length ? 1 : 0);
    } catch (err) {
      setLessonError(err instanceof Error ? err.message : 'Failed to load lesson.');
    } finally {
      setLoadingLesson(false);
    }
  }

  async function handleRunPractice() {
    if (!practiceCode.trim()) return;
    setRunningPractice(true);
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          code: practiceCode,
          stdin: '',
        }),
      });
      const result = (await res.json()) as CodeExecutionResult;
      setPracticeExecResult(result);
      onLogActivity('code_executed', `Ran practice for ${activeTopic.title}`, `Status: ${result.status}`, selectedLanguage);
    } catch (err) {
      setPracticeExecResult({
        status: 'runtime_error',
        language: selectedLanguage,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Execution failed.',
        executionTimeMs: 0,
      });
    } finally {
      setRunningPractice(false);
    }
  }

  async function handleEvaluatePractice() {
    if (!lesson || !practiceCode.trim()) return;
    setEvaluating(true);
    setLessonError(null);
    try {
      const res = await fetch('/api/ai/evaluate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: activeTopic.title,
          practiceQuestion: lesson.practiceQuestion,
          expectedOutput: lesson.practiceExpectedOutput,
          studentCode: practiceCode,
          language: selectedLanguage,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      const ev = data as LessonEvaluation;
      setEvaluation(ev);
      if (ev.isCorrect && !profile.completedTopics.includes(activeTopic.id)) {
        onToggleTopicComplete(activeTopic.id);
        onLogActivity('lesson_completed', `Mastered ${activeTopic.title}`, 'Passed independent practice exercise', selectedLanguage);
      }
    } catch (err) {
      setLessonError(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  }

  const isCompleted = profile.completedTopics.includes(activeTopic.id);

  return (
    <div className="space-y-6">
      {/* Header & Language Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Learn Programming
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Explore any level freely. Each topic follows our 8-step CS teaching methodology.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0D162B] p-1">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                onChangeLanguage(lang);
                const nextLevels = getCurriculumForLanguage(lang);
                const firstTopic = nextLevels[0].topics[0];
                setActiveTopic(firstTopic);
                setLesson(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedLanguage === lang
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Curriculum Roadmap + Active 8-Step AI Lesson */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Roadmap Sidebar */}
        <aside className="lg:col-span-4 space-y-4 max-h-[82vh] overflow-y-auto pr-1">
          {levels.map((lvl) => {
            const doneInLevel = lvl.topics.filter((t) =>
              profile.completedTopics.includes(t.id)
            ).length;
            return (
              <div
                key={lvl.level}
                className="rounded-xl border border-slate-800 bg-[#0D162B] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-indigo-300">
                    Level {lvl.level}
                  </p>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {doneInLevel}/{lvl.topics.length} done
                  </span>
                </div>
                <h2 className="mt-1 font-display text-base font-semibold text-white">
                  {lvl.title}
                </h2>
                <p className="mt-1 text-xs text-slate-400">{lvl.description}</p>

                <div className="mt-3 space-y-1">
                  {lvl.topics.map((topic) => {
                    const done = profile.completedTopics.includes(topic.id);
                    const active = activeTopic.id === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => void loadTopicLesson(topic, selectedLanguage)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600/20 text-white border border-indigo-500/50'
                            : 'text-slate-300 hover:bg-slate-800/70 border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          )}
                          <span className="truncate font-medium">{topic.title}</span>
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-500 tabular-nums">
                          {topic.estimatedMinutes}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* Right 8-Step AI Lesson Panel */}
        <section className="lg:col-span-8 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-indigo-300">
                  {activeTopic.levelTitle} · {selectedLanguage}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  {activeTopic.title}
                </h2>
                <p className="mt-1 text-sm text-slate-300">{activeTopic.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleTopicComplete(activeTopic.id);
                    if (!isCompleted) {
                      onLogActivity('lesson_completed', `Completed ${activeTopic.title}`, activeTopic.levelTitle, selectedLanguage);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompleted
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-[#080E1E] text-slate-200 hover:border-indigo-500'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isCompleted ? 'Completed' : 'Mark Completed'}
                </button>
                <button
                  type="button"
                  onClick={() => void loadTopicLesson(activeTopic, selectedLanguage)}
                  disabled={loadingLesson}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  {loadingLesson ? 'Teaching...' : lesson ? 'Refresh Lesson' : 'Teach Me This Topic'}
                </button>
              </div>
            </div>
          </div>

          {lessonError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
              {lessonError}
            </div>
          )}

          {loadingLesson && (
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D162B] p-6">
              <div className="h-5 w-1/3 animate-pulse rounded bg-slate-800" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-800/70" />
              <div className="h-32 w-full animate-pulse rounded bg-slate-800/70" />
              <p className="text-xs text-slate-400">
                Preparing your 8-step lesson tailored for {profile.experienceLevel} level...
              </p>
            </div>
          )}

          {!loadingLesson && !lesson && (
            <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-indigo-400" />
              <h3 className="mt-4 font-display text-lg font-semibold text-white">
                Ready to learn {activeTopic.title}?
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
                Click below to receive a clear concept explanation, everyday analogy, syntax breakdown, interactive dry run, and guided practice problem.
              </p>
              <button
                type="button"
                onClick={() => void loadTopicLesson(activeTopic, selectedLanguage)}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
              >
                Start 8-Step Guided Lesson
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {!loadingLesson && lesson && (
            <div className="space-y-6">
              {/* Step 1 & Step 2 */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                  <p className="text-xs font-semibold text-indigo-300">Step 1 · Concept Explanation</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200 whitespace-pre-line">
                    {lesson.conceptExplanation}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                  <p className="text-xs font-semibold text-blue-300">Step 2 · Real-Life Analogy</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200 whitespace-pre-line">
                    {lesson.realLifeAnalogy}
                  </p>
                </div>
              </div>

              {/* Step 3: Syntax */}
              <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                <p className="text-xs font-semibold text-indigo-300">Step 3 · Syntax Breakdown</p>
                <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-[#080E1E] p-4 font-mono text-xs text-blue-200">
                  {lesson.syntax}
                </pre>
                <ul className="mt-4 space-y-2 text-sm text-slate-300">
                  {lesson.syntaxExplanation?.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-xs text-indigo-400 tabular-nums">{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Step 4: Simple Example */}
              <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-indigo-300">Step 4 · Simple Beginner Example</p>
                  <button
                    type="button"
                    onClick={() => onOpenInPlayground(lesson.simpleExampleCode, selectedLanguage)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-500 cursor-pointer"
                  >
                    Open in Playground
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-[#080E1E] p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {lesson.simpleExampleCode}
                </pre>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {lesson.simpleExampleExplanation}
                </p>
              </div>

              {/* Step 5: Interactive Dry Run */}
              <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-blue-300">Step 5 · Step-by-Step Dry Run</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Watch how variables change line by line as the program executes.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDryRunStepIndex(1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDryRunStepIndex((prev) =>
                          Math.min(lesson.dryRun?.length || 0, prev + 1)
                        )
                      }
                      disabled={dryRunStepIndex >= (lesson.dryRun?.length || 0)}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 cursor-pointer"
                    >
                      Next Step
                    </button>
                    <button
                      type="button"
                      onClick={() => setDryRunStepIndex(lesson.dryRun?.length || 0)}
                      className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      Show All
                    </button>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#080E1E] text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Step</th>
                        <th className="px-4 py-2.5 font-medium">Line Executed</th>
                        <th className="px-4 py-2.5 font-medium">Variables in Memory</th>
                        <th className="px-4 py-2.5 font-medium">What Happens</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-[#0A1124]">
                      {(lesson.dryRun || []).slice(0, dryRunStepIndex).map((step) => (
                        <tr key={step.stepNumber}>
                          <td className="px-4 py-3 font-mono text-indigo-300 tabular-nums">
                            {step.stepNumber}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-200">{step.line}</td>
                          <td className="px-4 py-3 font-mono text-blue-300">{step.variables}</td>
                          <td className="px-4 py-3 text-slate-300">{step.explanation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Step 6: Logic Development */}
              <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                <p className="text-xs font-semibold text-indigo-300">
                  Step 6 · How to Think Before Writing Code
                </p>
                <ol className="mt-3 space-y-2 text-sm text-slate-200">
                  {lesson.logicDevelopment?.map((pt, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="font-mono text-xs font-semibold text-indigo-400 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Step 7 & Step 8: Independent Practice + AI Evaluation */}
              <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-emerald-300">
                    Step 7 · Your Turn to Practice
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-100">
                    {lesson.practiceQuestion}
                  </p>
                  {lesson.practiceExpectedOutput && (
                    <p className="mt-2 text-xs text-slate-400">
                      Expected output: <code className="font-mono text-slate-200">{lesson.practiceExpectedOutput}</code>
                    </p>
                  )}
                </div>

                <CodeEditor
                  value={practiceCode}
                  onChange={setPracticeCode}
                  language={selectedLanguage}
                  minHeight="220px"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleRunPractice()}
                    disabled={runningPractice}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#080E1E] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-blue-500 disabled:opacity-60 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 text-blue-400" />
                    {runningPractice ? 'Running...' : 'Run Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleEvaluatePractice()}
                    disabled={evaluating}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {evaluating ? 'Evaluating...' : 'Step 8: Evaluate My Code'}
                  </button>
                </div>

                {practiceExecResult && (
                  <div className="rounded-lg border border-slate-800 bg-[#080E1E] p-4 text-xs">
                    <p className="font-semibold text-slate-200">
                      Execution Status: {practiceExecResult.status.replace('_', ' ')} ({practiceExecResult.executionTimeMs}ms)
                    </p>
                    {practiceExecResult.message && (
                      <p className="mt-2 text-amber-300">{practiceExecResult.message}</p>
                    )}
                    {practiceExecResult.stdout && (
                      <pre className="mt-2 whitespace-pre-wrap font-mono text-emerald-300">
                        {practiceExecResult.stdout}
                      </pre>
                    )}
                    {practiceExecResult.stderr && (
                      <pre className="mt-2 whitespace-pre-wrap font-mono text-rose-300">
                        {practiceExecResult.stderr}
                      </pre>
                    )}
                  </div>
                )}

                {evaluation && (
                  <div className="rounded-lg border border-indigo-500/40 bg-[#0A1124] p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-4 w-4 ${evaluation.isCorrect ? 'text-emerald-400' : 'text-amber-400'}`}
                      />
                      <h3 className="font-display text-base font-semibold text-white">
                        Step 8 · {evaluation.feedbackTitle}
                      </h3>
                    </div>
                    <p className="text-sm text-emerald-200">{evaluation.whatYouDidWell}</p>
                    {evaluation.mistakesOrImprovements?.length > 0 && (
                      <ul className="space-y-1 text-sm text-slate-300">
                        {evaluation.mistakesOrImprovements.map((m, idx) => (
                          <li key={idx}>· {m}</li>
                        ))}
                      </ul>
                    )}
                    <p className="text-sm leading-relaxed text-slate-200">
                      {evaluation.adaptedExplanation}
                    </p>
                    {evaluation.improvedCode && (
                      <div>
                        <p className="text-xs font-medium text-slate-400">Clean Reference Solution:</p>
                        <pre className="mt-1.5 overflow-x-auto rounded-lg border border-slate-800 bg-[#080E1E] p-3 font-mono text-xs text-slate-100">
                          {evaluation.improvedCode}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
