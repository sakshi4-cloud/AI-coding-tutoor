import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import type { PracticeProblem, StudentProfile } from '../types/tutor';
import { PRACTICE_PROBLEMS } from '../data/practiceProblems';

interface PracticeProblemsViewProps {
  profile: StudentProfile;
  onSolveProblem: (problem: PracticeProblem) => void;
}

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'] as const;
const CATEGORIES = [
  'All',
  'Basic programming',
  'Number problems',
  'Conditional statements',
  'Loops',
  'Patterns',
  'Methods',
  'One-dimensional arrays',
  'Two-dimensional arrays',
  'Strings',
  'OOP',
  'Searching and sorting',
] as const;
const STATUS_FILTERS = ['All', 'Solved', 'Attempted', 'Unsolved'] as const;
const SESSION_COUNTS = [5, 10, 15, 20] as const;

export function PracticeProblemsView({ profile, onSolveProblem }: PracticeProblemsViewProps) {
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>('All');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');
  const [sessionCount, setSessionCount] = useState<(typeof SESSION_COUNTS)[number]>(10);

  function getStatus(problemId: string): 'Solved' | 'Attempted' | 'Unsolved' {
    if (profile.solvedProblemIds.includes(problemId)) return 'Solved';
    if (profile.attemptedProblemIds.includes(problemId)) return 'Attempted';
    return 'Unsolved';
  }

  const filteredProblems = useMemo(() => {
    return PRACTICE_PROBLEMS.filter((p) => {
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (category !== 'All' && p.category !== category) return false;
      const st = getStatus(p.id);
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      return true;
    }).slice(0, sessionCount);
  }, [difficulty, category, statusFilter, sessionCount, profile.solvedProblemIds, profile.attemptedProblemIds]);

  const solvedCount = profile.solvedProblemIds.length;
  const attemptedCount = profile.attemptedProblemIds.filter(
    (id) => !profile.solvedProblemIds.includes(id)
  ).length;
  const unsolvedCount = Math.max(0, PRACTICE_PROBLEMS.length - solvedCount - attemptedCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Practice Problems
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Structured question bank with sample & hidden test cases across 11 core computer science topics.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs tabular-nums">
          <span className="text-emerald-400 font-semibold">{solvedCount} Solved</span>
          <span className="text-slate-600">·</span>
          <span className="text-amber-300 font-semibold">{attemptedCount} Attempted</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400 font-semibold">{unsolvedCount} Unsolved</span>
        </div>
      </div>

      {/* Filters & Question Count Selector */}
      <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="filter-difficulty" className="block text-xs font-medium text-slate-400">
              Difficulty
            </label>
            <select
              id="filter-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as (typeof DIFFICULTIES)[number])}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-slate-400">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="block text-xs font-medium text-slate-400">
              Progress Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as (typeof STATUS_FILTERS)[number])}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-400">Questions to Practice</span>
            <div className="mt-1.5 flex items-center gap-1 rounded-lg border border-slate-700 bg-[#080E1E] p-1">
              {SESSION_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setSessionCount(cnt)}
                  className={`flex-1 rounded-md py-1 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    sessionCount === cnt
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Problem List */}
      {filteredProblems.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-8 text-center">
          <p className="text-sm text-slate-300">No problems match the selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setDifficulty('All');
              setCategory('All');
              setStatusFilter('All');
            }}
            className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-indigo-300 hover:border-indigo-500 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredProblems.map((prob) => {
            const st = getStatus(prob.id);
            return (
              <div
                key={prob.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D162B] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-indigo-300 font-medium">
                      {prob.difficulty} · {prob.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        st === 'Solved'
                          ? 'text-emerald-400'
                          : st === 'Attempted'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {st === 'Solved' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : st === 'Attempted' ? (
                        <Clock className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      {st}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-semibold text-white">
                    {prob.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {prob.statement}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    {prob.topics.join(' · ')} · {prob.testCases.length} test cases
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs">
                  <span className="font-mono text-slate-400 truncate max-w-[60%]">
                    Sample: {prob.sampleInput.replace(/\n/g, ' ')} → {prob.sampleOutput.replace(/\n/g, ' ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSolveProblem(prob)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Solve
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
