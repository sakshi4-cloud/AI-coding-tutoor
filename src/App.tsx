import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  Bug,
  Code2,
  Home,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Terminal,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  ActivityType,
  AppSection,
  CurriculumTopic,
  Language,
  LearningActivity,
  PracticeProblem,
  StudentProfile,
} from './types/tutor';
import { auth, googleProvider } from './lib/firebase';
import {
  calculateUpdatedStreak,
  createOrUpdateStudentProfile,
  fetchStudentActivities,
  fetchStudentProfile,
  loadLocalActivities,
  loadLocalProfile,
  persistProgressUpdate,
  recordLearningActivity,
  todayIsoDate,
} from './lib/tutorStorage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WelcomePage } from './components/WelcomePage';
import { OnboardingFlow } from './components/OnboardingFlow';
import { DashboardView } from './components/DashboardView';
import { CurriculumView } from './components/CurriculumView';
import { LogicBuilderView } from './components/LogicBuilderView';
import { PracticeProblemsView } from './components/PracticeProblemsView';
import { CodePlaygroundView } from './components/CodePlaygroundView';
import { DebugView } from './components/DebugView';
import { DoubtSolverView } from './components/DoubtSolverView';
import { MockInterviewView } from './components/MockInterviewView';
import { ProgressView } from './components/ProgressView';

const DEFAULT_PROFILE: StudentProfile = {
  uid: 'local-student',
  name: 'Student',
  qualification: 'Computer Science Learner',
  academicYear: '1st Year',
  experienceLevel: 'Complete Beginner',
  preferredLanguage: 'Java',
  learningGoals: 'Build strong logic and master programming step by step.',
  learningPace: 'Gentle & Thorough',
  completedTopics: [],
  solvedProblemIds: [],
  attemptedProblemIds: [],
  streakDays: 1,
  lastActiveDate: todayIsoDate(),
  totalRuns: 0,
};

const NAV_ITEMS: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'learn', label: 'Learn Programming', icon: BookOpen },
  { id: 'logic', label: 'Logic Builder', icon: Lightbulb },
  { id: 'practice', label: 'Practice Problems', icon: Code2 },
  { id: 'playground', label: 'Code Playground', icon: Terminal },
  { id: 'debug', label: 'Debug My Code', icon: Bug },
  { id: 'doubt', label: 'AI Doubt Solver', icon: MessageSquare },
  { id: 'interview', label: 'Mock Interview', icon: UserCheck },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

function TutorShell() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [savedProfile, setSavedProfile] = useState<StudentProfile | null>(() => loadLocalProfile());
  const [activities, setActivities] = useState<LearningActivity[]>(() => loadLocalActivities());

  const [section, setSection] = useState<AppSection>('welcome');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(
    () => loadLocalProfile()?.preferredLanguage || 'Java'
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Cross-view handoff state
  const [activeTopic, setActiveTopic] = useState<CurriculumTopic | null>(null);
  const [activeProblem, setActiveProblem] = useState<PracticeProblem | null>(null);
  const [playgroundCode, setPlaygroundCode] = useState<string | null>(null);
  const [debugPayload, setDebugPayload] = useState<{ code: string; error?: string } | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthReady(true);

      if (user) {
        try {
          const remote = await fetchStudentProfile(user.uid);
          if (remote) {
            setSavedProfile(remote);
            setSelectedLanguage(remote.preferredLanguage);
          } else {
            const local = loadLocalProfile();
            if (local) {
              const synced = await createOrUpdateStudentProfile({ ...local, uid: user.uid }, true);
              setSavedProfile(synced);
            }
          }
          const remoteActs = await fetchStudentActivities(user.uid);
          if (remoteActs.length > 0) {
            setActivities(remoteActs);
          }
        } catch (err) {
          console.error('Cloud sync notice:', err);
        }
      }
    });
    return unsub;
  }, []);

  const activeProfile = savedProfile || DEFAULT_PROFILE;

  async function handleGoogleSignIn() {
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthNotice(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    }
  }

  async function handleSignOut() {
    await signOut(auth);
  }

  async function handleSaveProfile(draft: Omit<StudentProfile, 'createdAt' | 'updatedAt'>) {
    const isNew = !savedProfile || savedProfile.uid === 'local-student';
    const next = await createOrUpdateStudentProfile(draft, isNew);
    setSavedProfile(next);
    setSelectedLanguage(next.preferredLanguage);
    setSection('dashboard');
  }

  function handleNavigate(target: AppSection) {
    if (target !== 'playground') {
      setPlaygroundCode(null);
    }
    setSection(target);
    setMobileNavOpen(false);
  }

  async function handleLogActivity(
    type: ActivityType,
    title: string,
    detail: string,
    lang: Language
  ) {
    const act = await recordLearningActivity(type, title, detail, lang);
    setActivities((prev) => [act, ...prev].slice(0, 40));
  }

  async function handleToggleTopicComplete(topicId: string) {
    const exists = activeProfile.completedTopics.includes(topicId);
    const nextTopics = exists
      ? activeProfile.completedTopics.filter((id) => id !== topicId)
      : [...activeProfile.completedTopics, topicId];

    const updated = await persistProgressUpdate(activeProfile, {
      completedTopics: nextTopics,
      solvedProblemIds: activeProfile.solvedProblemIds,
      attemptedProblemIds: activeProfile.attemptedProblemIds,
      streakDays: calculateUpdatedStreak(activeProfile.lastActiveDate, activeProfile.streakDays),
      lastActiveDate: todayIsoDate(),
      totalRuns: activeProfile.totalRuns,
      preferredLanguage: selectedLanguage,
    });
    setSavedProfile(updated);
  }

  async function handleRecordExecution(
    problemId: string | null,
    passedAll: boolean,
    lang: Language
  ) {
    const solved = new Set(activeProfile.solvedProblemIds);
    const attempted = new Set(activeProfile.attemptedProblemIds);

    if (problemId) {
      attempted.add(problemId);
      if (passedAll) {
        solved.add(problemId);
        void handleLogActivity('problem_solved', `Solved problem (${problemId})`, 'All test cases passed', lang);
      } else {
        void handleLogActivity('problem_attempted', `Practiced problem (${problemId})`, 'Executed code in playground', lang);
      }
    } else {
      void handleLogActivity('code_executed', `Ran ${lang} sandbox code`, 'Playground execution', lang);
    }

    const updated = await persistProgressUpdate(activeProfile, {
      completedTopics: activeProfile.completedTopics,
      solvedProblemIds: Array.from(solved),
      attemptedProblemIds: Array.from(attempted),
      streakDays: calculateUpdatedStreak(activeProfile.lastActiveDate, activeProfile.streakDays),
      lastActiveDate: todayIsoDate(),
      totalRuns: activeProfile.totalRuns + 1,
      preferredLanguage: selectedLanguage,
    });
    setSavedProfile(updated);
  }

  function handleChangeLanguage(lang: Language) {
    setSelectedLanguage(lang);
    if (savedProfile) {
      void persistProgressUpdate(savedProfile, {
        completedTopics: savedProfile.completedTopics,
        solvedProblemIds: savedProfile.solvedProblemIds,
        attemptedProblemIds: savedProfile.attemptedProblemIds,
        streakDays: savedProfile.streakDays,
        lastActiveDate: savedProfile.lastActiveDate,
        totalRuns: savedProfile.totalRuns,
        preferredLanguage: lang,
      }).then(setSavedProfile);
    }
  }

  if (section === 'welcome') {
    return (
      <WelcomePage
        hasProfile={Boolean(savedProfile)}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleChangeLanguage}
        onStartLearning={() => setSection(savedProfile ? 'dashboard' : 'onboarding')}
        onNavigate={(target) => {
          setSection(target);
        }}
      />
    );
  }

  if (section === 'onboarding') {
    return (
      <OnboardingFlow
        initialProfile={savedProfile}
        isSignedIn={Boolean(authUser)}
        authEmail={authUser?.email || null}
        onGoogleSignIn={handleGoogleSignIn}
        onSaveProfile={handleSaveProfile}
        onCancel={() => setSection(savedProfile ? 'dashboard' : 'welcome')}
      />
    );
  }

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === section)?.label || 'Workspace';

  return (
    <div className="flex min-h-screen bg-[#080E1E] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-800 lg:bg-[#0A1124]">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <button
            type="button"
            onClick={() => setSection('welcome')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            AI Code Tutor
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Primary Workspace Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-3 space-y-1.5">
          <button
            type="button"
            onClick={() => setSection('onboarding')}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800/70 hover:text-white cursor-pointer"
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span className="truncate">Profile ({activeProfile.name})</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('welcome')}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800/70 hover:text-white cursor-pointer"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Welcome Home</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0A1124]">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <span className="font-display text-lg font-bold text-white">AI Code Tutor</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between gap-4 border-b border-slate-800 bg-[#080E1E] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-800 p-2 text-slate-300 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="truncate text-sm font-medium text-slate-300">
              AI Code Tutor <span className="mx-1.5 text-slate-600">/</span>{' '}
              <span className="text-white font-semibold">{currentNavLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!savedProfile && (
              <button
                type="button"
                onClick={() => setSection('onboarding')}
                className="rounded-lg border border-indigo-500/40 bg-indigo-600/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/25 whitespace-nowrap cursor-pointer"
              >
                Personalize Profile
              </button>
            )}

            {authReady && !authUser && (
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 whitespace-nowrap cursor-pointer"
              >
                Sign in to Sync
              </button>
            )}

            {authUser && (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs text-slate-400 truncate max-w-[180px]">
                  {authUser.email}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  aria-label="Sign out"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {authNotice && (
          <div className="mx-6 mt-4 rounded-lg border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
            {authNotice}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8">
          <div className="mx-auto max-w-6xl">
            {section === 'dashboard' && (
              <DashboardView
                profile={activeProfile}
                activities={activities}
                onNavigate={handleNavigate}
                onOpenTopic={(topic) => {
                  setActiveTopic(topic);
                  setSection('learn');
                }}
                onOpenProblem={(prob) => {
                  setActiveProblem(prob);
                  setPlaygroundCode(null);
                  setSection('playground');
                }}
              />
            )}

            {section === 'learn' && (
              <CurriculumView
                profile={activeProfile}
                selectedLanguage={selectedLanguage}
                initialTopic={activeTopic}
                onChangeLanguage={handleChangeLanguage}
                onToggleTopicComplete={(id) => void handleToggleTopicComplete(id)}
                onOpenInPlayground={(code, lang) => {
                  setSelectedLanguage(lang);
                  setActiveProblem(null);
                  setPlaygroundCode(code);
                  setSection('playground');
                }}
                onLogActivity={(type, title, detail, lang) =>
                  void handleLogActivity(type, title, detail, lang)
                }
              />
            )}

            {section === 'logic' && (
              <LogicBuilderView
                profile={activeProfile}
                selectedLanguage={selectedLanguage}
                onOpenInPlayground={(code, lang) => {
                  setSelectedLanguage(lang);
                  setActiveProblem(null);
                  setPlaygroundCode(code);
                  setSection('playground');
                }}
                onLogActivity={(type, title, detail, lang) =>
                  void handleLogActivity(type, title, detail, lang)
                }
              />
            )}

            {section === 'practice' && (
              <PracticeProblemsView
                profile={activeProfile}
                onSolveProblem={(prob) => {
                  setActiveProblem(prob);
                  setPlaygroundCode(null);
                  setSection('playground');
                }}
              />
            )}

            {section === 'playground' && (
              <CodePlaygroundView
                selectedLanguage={selectedLanguage}
                activeProblem={activeProblem}
                injectedCode={playgroundCode}
                onChangeLanguage={handleChangeLanguage}
                onSelectProblem={(prob) => {
                  setActiveProblem(prob);
                  setPlaygroundCode(null);
                }}
                onRecordExecution={(pid, passedAll, lang) =>
                  void handleRecordExecution(pid, passedAll, lang)
                }
                onDebugCode={(code, lang, err) => {
                  setSelectedLanguage(lang);
                  setDebugPayload({ code, error: err });
                  setSection('debug');
                }}
              />
            )}

            {section === 'debug' && (
              <DebugView
                profile={activeProfile}
                selectedLanguage={selectedLanguage}
                initialCode={debugPayload?.code}
                initialError={debugPayload?.error}
                onChangeLanguage={handleChangeLanguage}
                onOpenInPlayground={(code, lang) => {
                  setSelectedLanguage(lang);
                  setActiveProblem(null);
                  setPlaygroundCode(code);
                  setSection('playground');
                }}
                onLogActivity={(type, title, detail, lang) =>
                  void handleLogActivity(type, title, detail, lang)
                }
              />
            )}

            {section === 'doubt' && (
              <DoubtSolverView
                profile={activeProfile}
                selectedLanguage={selectedLanguage}
                onOpenInPlayground={(code, lang) => {
                  setSelectedLanguage(lang);
                  setActiveProblem(null);
                  setPlaygroundCode(code);
                  setSection('playground');
                }}
                onLogActivity={(type, title, detail, lang) =>
                  void handleLogActivity(type, title, detail, lang)
                }
              />
            )}

            {section === 'interview' && (
              <MockInterviewView
                profile={activeProfile}
                selectedLanguage={selectedLanguage}
                onLogActivity={(type, title, detail, lang) =>
                  void handleLogActivity(type, title, detail, lang)
                }
              />
            )}

            {section === 'progress' && (
              <ProgressView
                profile={activeProfile}
                activities={activities}
                onEditProfile={() => setSection('onboarding')}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TutorShell />
    </ErrorBoundary>
  );
}
