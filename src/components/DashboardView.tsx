import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bug,
  CheckCircle2,
  Code2,
  Flame,
  Lightbulb,
  MessageSquare,
  Terminal,
  UserCheck,
} from 'lucide-react';
import type {
  AppSection,
  CurriculumTopic,
  LearningActivity,
  PracticeProblem,
  StudentProfile,
} from '../types/tutor';
import { getAllTopicsForLanguage } from '../data/curriculum';
import { PRACTICE_PROBLEMS } from '../data/practiceProblems';

interface DashboardViewProps {
  profile: StudentProfile;
  activities: LearningActivity[];
  onNavigate: (section: AppSection) => void;
  onOpenTopic: (topic: CurriculumTopic) => void;
  onOpenProblem: (problem: PracticeProblem) => void;
}

const WORKSPACE_SECTIONS: {
  id: AppSection;
  title: string;
  description: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'learn',
    title: 'Learn Programming',
    description: '8-level structured curriculum with 8-step AI teaching and dry runs.',
    icon: BookOpen,
  },
  {
    id: 'logic',
    title: 'Logic Builder',
    description: 'Reason through inputs, pseudocode, and progressive hints before coding.',
    icon: Lightbulb,
  },
  {
    id: 'practice',
    title: 'Practice Problems',
    description: '20 curated coding problems across 11 categories and 3 difficulty tiers.',
    icon: Code2,
  },
  {
    id: 'playground',
    title: 'Code Playground',
    description: 'Syntax-highlighted IDE with live compiler/runtime output and test runner.',
    icon: Terminal,
  },
  {
    id: 'debug',
    title: 'Debug My Code',
    description: 'Find, explain, hint, or fix syntax, logical, and runtime errors.',
    icon: Bug,
  },
  {
    id: 'doubt',
    title: 'AI Doubt Solver',
    description: 'Ask any programming question and get clear, judgment-free explanations.',
    icon: MessageSquare,
  },
  {
    id: 'interview',
    title: 'Mock Coding Interview',
    description: 'Practice structured problem explanation, coding, and complexity review.',
    icon: UserCheck,
  },
  {
    id: 'progress',
    title: 'Progress and Performance',
    description: 'Inspect topic mastery, category breakdown, and recent study milestones.',
    icon: BarChart3,
  },
];

export function DashboardView({
  profile,
  activities,
  onNavigate,
  onOpenTopic,
  onOpenProblem,
}: DashboardViewProps) {
  const allTopics = getAllTopicsForLanguage(profile.preferredLanguage);
  const completedCount = profile.completedTopics.filter((id) =>
    allTopics.some((t) => t.id === id)
  ).length;
  const progressPct = allTopics.length > 0 ? Math.round((completedCount / allTopics.length) * 100) : 0;

  const recommendedTopic =
    allTopics.find((t) => !profile.completedTopics.includes(t.id)) || allTopics[0];

  // Deterministic daily challenge based on calendar day
  const daySeed = Math.floor(Date.now() / 86400000);
  const dailyChallenge = PRACTICE_PROBLEMS[daySeed % PRACTICE_PROBLEMS.length];

  return (
    <div className="space-y-8">
      {/* Personalized Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-sm font-medium text-indigo-300">
            {profile.preferredLanguage} Track · {profile.experienceLevel} · {profile.learningPace}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Welcome back, {profile.name}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Goal: {profile.learningGoals}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenTopic(recommendedTopic)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Resume: {recommendedTopic.title}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs font-medium text-slate-400">Learning Progress ({profile.preferredLanguage})</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">{progressPct}%</p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs font-medium text-slate-400">Topics Completed</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {completedCount} <span className="text-sm font-normal text-slate-400">/ {allTopics.length}</span>
          </p>
          <p className="mt-2 text-xs text-slate-400">Structured roadmap modules</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs font-medium text-slate-400">Coding Problems Solved</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {profile.solvedProblemIds.length}{' '}
            <span className="text-sm font-normal text-slate-400">/ {PRACTICE_PROBLEMS.length}</span>
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {profile.attemptedProblemIds.length} attempted in progress
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs font-medium text-slate-400">Current Learning Streak</p>
          <div className="mt-2 flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            <p className="font-display text-2xl font-bold text-white tabular-nums">
              {profile.streakDays} {profile.streakDays === 1 ? 'day' : 'days'}
            </p>
          </div>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">{profile.totalRuns} total code runs</p>
        </div>
      </div>

      {/* Recommended Next Topic & Daily Coding Challenge */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D162B] p-6">
          <div>
            <p className="text-xs font-medium text-indigo-300">
              Recommended Next Topic · {recommendedTopic.levelTitle}
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-white">
              {recommendedTopic.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {recommendedTopic.summary}
            </p>
            <p className="mt-3 text-xs text-slate-400 tabular-nums">
              Estimated study time: ~{recommendedTopic.estimatedMinutes} min · Includes 8-step explanation & dry run
            </p>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenTopic(recommendedTopic)}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              Start Guided Lesson
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Browse Full Roadmap
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D162B] p-6">
          <div>
            <p className="text-xs font-medium text-blue-300">
              Daily Coding Challenge · {dailyChallenge.difficulty} · {dailyChallenge.category}
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-white">
              {dailyChallenge.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {dailyChallenge.statement}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Topics: {dailyChallenge.topics.join(' · ')}
            </p>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenProblem(dailyChallenge)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
            >
              Solve in Playground
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('logic')}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Build Logic First
            </button>
          </div>
        </div>
      </div>

      {/* All 8 Main Sections Grid */}
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Learning Workspace</h2>
        <p className="mt-1 text-sm text-slate-400">Jump directly into any study, practice, or coaching studio.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKSPACE_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onNavigate(sec.id)}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D162B] p-5 text-left hover:border-indigo-500/60 hover:bg-[#111C35] transition-colors cursor-pointer"
              >
                <div>
                  <Icon className="h-5 w-5 text-indigo-400" />
                  <h3 className="mt-3 font-display text-base font-semibold text-white">{sec.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{sec.description}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-indigo-300">
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-white">Recent Activities</h2>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
          >
            View Full Performance
          </button>
        </div>

        {activities.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No study sessions recorded yet. Open a curriculum lesson or solve today&apos;s coding challenge to log your first milestone.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/80">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">{act.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {act.language} · {act.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                  {new Date(act.createdAtMs).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
