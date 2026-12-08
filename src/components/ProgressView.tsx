import { CheckCircle2, Flame, Settings } from 'lucide-react';
import type { LearningActivity, StudentProfile } from '../types/tutor';
import { getCurriculumForLanguage } from '../data/curriculum';
import { PRACTICE_PROBLEMS } from '../data/practiceProblems';

interface ProgressViewProps {
  profile: StudentProfile;
  activities: LearningActivity[];
  onEditProfile: () => void;
}

export function ProgressView({ profile, activities, onEditProfile }: ProgressViewProps) {
  const levels = getCurriculumForLanguage(profile.preferredLanguage);
  const totalTopics = levels.reduce((acc, l) => acc + l.topics.length, 0);
  const completedTopicsCount = levels.reduce(
    (acc, l) => acc + l.topics.filter((t) => profile.completedTopics.includes(t.id)).length,
    0
  );

  const easyTotal = PRACTICE_PROBLEMS.filter((p) => p.difficulty === 'Easy').length;
  const medTotal = PRACTICE_PROBLEMS.filter((p) => p.difficulty === 'Medium').length;
  const hardTotal = PRACTICE_PROBLEMS.filter((p) => p.difficulty === 'Hard').length;

  const easySolved = PRACTICE_PROBLEMS.filter(
    (p) => p.difficulty === 'Easy' && profile.solvedProblemIds.includes(p.id)
  ).length;
  const medSolved = PRACTICE_PROBLEMS.filter(
    (p) => p.difficulty === 'Medium' && profile.solvedProblemIds.includes(p.id)
  ).length;
  const hardSolved = PRACTICE_PROBLEMS.filter(
    (p) => p.difficulty === 'Hard' && profile.solvedProblemIds.includes(p.id)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Progress & Performance
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {profile.name} · {profile.qualification} ({profile.academicYear}) · {profile.experienceLevel}
          </p>
        </div>
        <button
          type="button"
          onClick={onEditProfile}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0D162B] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-indigo-500 cursor-pointer"
        >
          <Settings className="h-4 w-4" />
          Edit Profile & Pace
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs text-slate-400">Curriculum Mastery ({profile.preferredLanguage})</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {completedTopicsCount} / {totalTopics} Topics
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs text-slate-400">Practice Accuracy & Volume</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {profile.solvedProblemIds.length} Solved · {profile.attemptedProblemIds.length} Attempted
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <p className="text-xs text-slate-400">Consistency & Runs</p>
          <div className="mt-2 flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            <p className="font-display text-2xl font-bold text-white tabular-nums">
              {profile.streakDays}d Streak · {profile.totalRuns} Runs
            </p>
          </div>
        </div>
      </div>

      {/* Level-by-Level Curriculum Breakdown + Problem Difficulty Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">
            {profile.preferredLanguage} Roadmap Progress
          </h2>
          <div className="space-y-4">
            {levels.map((lvl) => {
              const done = lvl.topics.filter((t) => profile.completedTopics.includes(t.id)).length;
              const pct = Math.round((done / lvl.topics.length) * 100);
              return (
                <div key={lvl.level}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      Level {lvl.level}: {lvl.title}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {done}/{lvl.topics.length} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">Practice Breakdown</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-emerald-300">Easy Problems</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {easySolved} / {easyTotal}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-amber-300">Medium Problems</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {medSolved} / {medTotal}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-rose-300">Hard Problems</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {hardSolved} / {hardTotal}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
            <h2 className="font-display text-lg font-semibold text-white">Activity Timeline</h2>
            {activities.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">No study milestones logged yet.</p>
            ) : (
              <div className="mt-3 max-h-[260px] divide-y divide-slate-800 overflow-y-auto pr-1">
                {activities.map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5 py-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-100">{a.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {a.language} · {a.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
