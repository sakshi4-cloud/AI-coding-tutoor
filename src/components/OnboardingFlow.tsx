import { useState } from 'react';
import { ArrowRight, CheckCircle2, Cloud } from 'lucide-react';
import type {
  ExperienceLevel,
  Language,
  LearningPace,
  StudentProfile,
} from '../types/tutor';
import { todayIsoDate } from '../lib/tutorStorage';

interface OnboardingFlowProps {
  initialProfile: StudentProfile | null;
  isSignedIn: boolean;
  authEmail: string | null;
  onGoogleSignIn: () => Promise<void>;
  onSaveProfile: (profile: Omit<StudentProfile, 'createdAt' | 'updatedAt'>) => Promise<void>;
  onCancel?: () => void;
}

const EXPERIENCE_LEVELS: { level: ExperienceLevel; detail: string }[] = [
  { level: 'Complete Beginner', detail: 'Never written code before. Plain-English explanations first.' },
  { level: 'Beginner', detail: 'Know basic variables or print statements, building core logic.' },
  { level: 'Intermediate', detail: 'Comfortable with loops and functions; practicing arrays and OOP.' },
  { level: 'Advanced', detail: 'Focused on algorithms, clean architecture, and interview depth.' },
];

const LANGUAGES: Language[] = ['Java', 'Python', 'C', 'C++', 'JavaScript'];

const PACES: { pace: LearningPace; detail: string }[] = [
  { pace: 'Gentle & Thorough', detail: 'Extra analogies, smaller steps, and detailed dry runs.' },
  { pace: 'Balanced', detail: 'Clear concepts paired immediately with practice exercises.' },
  { pace: 'Accelerated', detail: 'Concise concepts and faster progression to problem solving.' },
];

export function OnboardingFlow({
  initialProfile,
  isSignedIn,
  authEmail,
  onGoogleSignIn,
  onSaveProfile,
  onCancel,
}: OnboardingFlowProps) {
  const [name, setName] = useState(initialProfile?.name || '');
  const [qualification, setQualification] = useState(initialProfile?.qualification || 'B.Tech / B.Sc Computer Science');
  const [academicYear, setAcademicYear] = useState(initialProfile?.academicYear || '1st Year');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    initialProfile?.experienceLevel || 'Complete Beginner'
  );
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    initialProfile?.preferredLanguage || 'Java'
  );
  const [learningGoals, setLearningGoals] = useState(
    initialProfile?.learningGoals || 'Understand programming fundamentals, build logical thinking, and solve coding problems confidently.'
  );
  const [learningPace, setLearningPace] = useState<LearningPace>(
    initialProfile?.learningPace || 'Gentle & Thorough'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name so your tutor can address you personally.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSaveProfile({
        uid: initialProfile?.uid || 'local-student',
        name: name.trim(),
        qualification: qualification.trim() || 'Student',
        academicYear: academicYear.trim() || 'Year 1',
        experienceLevel,
        preferredLanguage,
        learningGoals: learningGoals.trim() || 'Build programming confidence',
        learningPace,
        completedTopics: initialProfile?.completedTopics || [],
        solvedProblemIds: initialProfile?.solvedProblemIds || [],
        attemptedProblemIds: initialProfile?.attemptedProblemIds || [],
        streakDays: initialProfile?.streakDays ?? 1,
        lastActiveDate: initialProfile?.lastActiveDate || todayIsoDate(),
        totalRuns: initialProfile?.totalRuns ?? 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080E1E] px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-indigo-300">Student Profile & Personalization</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              Tailor Your AI Programming Teacher
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Your tutor adapts vocabulary, analogies, dry-run detail, and problem difficulty directly to your background.
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Back
            </button>
          )}
        </div>

        {/* Optional Cloud Sync Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0D162B] p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Cloud className="h-4 w-4 text-blue-400" />
              {isSignedIn ? `Cloud Sync Active (${authEmail})` : 'Save Progress to Your Cloud Account (Optional)'}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {isSignedIn
                ? 'Your profile, completed lessons, and solved problems sync automatically to Firestore.'
                : 'Sign in with Google to sync your roadmap across devices, or continue locally right away.'}
            </p>
          </div>
          {!isSignedIn ? (
            <button
              type="button"
              onClick={() => void onGoogleSignIn()}
              className="rounded-lg border border-indigo-500/50 bg-indigo-600/20 px-4 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Google
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Connected
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-slate-800 bg-[#0D162B] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium text-slate-200">
                Student Name
              </label>
              <input
                id="student-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sakshi Kumari"
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="academic-year" className="block text-sm font-medium text-slate-200">
                Current Academic Year / Stage
              </label>
              <input
                id="academic-year"
                type="text"
                required
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="e.g., 1st Year, High School Grade 11, Self-Taught"
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="qualification" className="block text-sm font-medium text-slate-200">
              Educational Qualification / Program
            </label>
            <input
              id="qualification"
              type="text"
              required
              value={qualification}
              onChange={(e) => setAcademicYearOrQual(e.target.value, setQualification)}
              placeholder="e.g., B.Tech Computer Science, BCA, High School, Career Switcher"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200">
              Programming Experience & Current Knowledge Level
            </span>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EXPERIENCE_LEVELS.map((item) => {
                const active = experienceLevel === item.level;
                return (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => setExperienceLevel(item.level)}
                    className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-indigo-500 bg-indigo-600/15'
                        : 'border-slate-800 bg-[#080E1E] hover:border-slate-700'
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">{item.level}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-medium text-slate-200">Preferred Programming Language</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setPreferredLanguage(lang)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      preferredLanguage === lang
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-700 bg-[#080E1E] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-200">Preferred Learning Pace</span>
              <div className="mt-2 space-y-2">
                {PACES.map((p) => (
                  <button
                    key={p.pace}
                    type="button"
                    onClick={() => setLearningPace(p.pace)}
                    className={`w-full rounded-lg border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                      learningPace === p.pace
                        ? 'border-indigo-500 bg-indigo-600/15'
                        : 'border-slate-800 bg-[#080E1E] hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-semibold text-white">{p.pace}</span>
                    <span className="ml-2 text-xs text-slate-400">— {p.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="learning-goals" className="block text-sm font-medium text-slate-200">
              Your Learning Goals
            </label>
            <textarea
              id="learning-goals"
              rows={3}
              required
              value={learningGoals}
              onChange={(e) => setLearningGoals(e.target.value)}
              placeholder="What do you want to achieve? (e.g., master loops and arrays, prepare for college labs, crack internship coding rounds)"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080E1E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? 'Saving Profile...' : 'Save & Open My Dashboard'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function setAcademicYearOrQual(val: string, setter: (v: string) => void) {
  setter(val);
}
