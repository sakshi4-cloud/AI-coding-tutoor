import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bug,
  Code2,
  Compass,
  Lightbulb,
  MessageSquare,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import type { AppSection, Language } from '../types/tutor';

interface WelcomePageProps {
  hasProfile: boolean;
  selectedLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
  onStartLearning: () => void;
  onNavigate: (section: AppSection) => void;
}

const LANGUAGES: { name: Language; tag: string; blurb: string }[] = [
  {
    name: 'Java',
    tag: 'Recommended Default',
    blurb: 'Structured object-oriented clarity, strong types, and an 8-level university-grade roadmap.',
  },
  {
    name: 'Python',
    tag: 'Live Execution Ready',
    blurb: 'Clean readable syntax ideal for first-time coders building problem-solving fluency quickly.',
  },
  {
    name: 'C',
    tag: 'Live Execution Ready',
    blurb: 'Understand how memory, loops, arrays, and functions work close to the machine.',
  },
  {
    name: 'C++',
    tag: 'Live Execution Ready',
    blurb: 'Fast compiled execution, standard containers, and competitive problem solving.',
  },
  {
    name: 'JavaScript',
    tag: 'Live Execution Ready',
    blurb: 'Modern web programming logic, functions, and interactive data manipulation.',
  },
];

const FEATURES = [
  {
    icon: BookOpen,
    title: '8-Step AI Teaching Engine',
    description:
      'Every concept starts with plain language and an everyday analogy, then moves through syntax, dry-run variable traces, and guided practice.',
  },
  {
    icon: Lightbulb,
    title: 'Logic Builder Before Syntax',
    description:
      'Toggle "Teach Me the Logic" to decompose inputs, conditions, flowcharts, and 4 progressive hints before seeing a single line of code.',
  },
  {
    icon: Terminal,
    title: 'Real Coding Workspace',
    description:
      'Write code with syntax highlighting, line numbers, and multi-test execution with real compiler and runtime feedback.',
  },
  {
    icon: Bug,
    title: 'Line-by-Line Debugging Coach',
    description:
      'Choose Find the Error, Explain the Error, Hint Only, or Fix My Code so you learn why bugs happen instead of blindly copying patches.',
  },
  {
    icon: MessageSquare,
    title: 'Personal Doubt Solver & Mock Interviews',
    description:
      'Ask beginner questions without hesitation or practice realistic interview walkthroughs tailored to your academic stage.',
  },
  {
    icon: TrendingUp,
    title: 'Adaptive Progress Tracking',
    description:
      'Track completed topics, solved vs. attempted problems, daily study streaks, and recommended next milestones.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01. Set Your Baseline',
    detail: 'Tell your tutor your current experience level, academic background, preferred language, and comfortable learning pace.',
  },
  {
    step: '02. Understand Before Memorizing',
    detail: 'Follow crystal-clear explanations, real-world analogies, and step-by-step dry runs showing how variables change in memory.',
  },
  {
    step: '03. Reason Through Logic',
    detail: 'Practice breaking problems into inputs, outputs, conditions, and pseudocode before writing code.',
  },
  {
    step: '04. Write, Run & Debug',
    detail: 'Solve structured problems in the coding workspace, test edge cases, and get teacher-style feedback on your code.',
  },
];

export function WelcomePage({
  hasProfile,
  selectedLanguage,
  onSelectLanguage,
  onStartLearning,
  onNavigate,
}: WelcomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#080E1E] text-slate-100">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080E1E]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            AI Code Tutor
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#languages" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Languages
            </a>
            <a href="#features" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <button
              type="button"
              onClick={() => onNavigate(hasProfile ? 'learn' : 'onboarding')}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Roadmap
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onStartLearning}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              {hasProfile ? 'Open Dashboard' : 'Start Learning'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split Section */}
        <section className="mx-auto max-w-6xl px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="mb-4 text-sm font-medium text-indigo-300">
                Personal AI Programming Teacher · Beginner to Advanced
              </p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl leading-[1.12] text-balance">
                Learn to Code. Think Logically. Build Confidently.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Your personal AI coding tutor that teaches you programming step by step, helps you solve problems and makes coding easier to understand.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartLearning}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {hasProfile ? 'Continue Learning' : 'Start Learning'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0D162B] px-5 py-3 text-sm font-medium text-slate-100 hover:border-indigo-500/60 hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="h-4 w-4 text-blue-400" />
                  Practice Coding
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('learn')}
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-indigo-400" />
                  View Learning Roadmap
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-slate-800 bg-[#0D162B]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_code_studio_1796757601283.jpg"
                    alt="AI Code Tutor interactive computer science studio"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-[#0D162B] via-[#131F3F] to-[#1E1B4B] p-8 text-center">
                    <Code2 className="mb-3 h-10 w-10 text-indigo-400" />
                    <p className="font-display text-lg font-semibold text-white">Structured Programming Studio</p>
                    <p className="mt-1 text-sm text-slate-400">Step-by-step teaching, dry runs, and real code execution</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Explore Programming Languages */}
        <section id="languages" className="border-t border-slate-800/80 bg-[#0A1124] py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Explore Programming Languages
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-300">
                  Start with our comprehensive 8-level Java curriculum or switch seamlessly between Python, C, C++, and JavaScript at any time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Curriculum
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {LANGUAGES.map((lang) => {
                const isSelected = selectedLanguage === lang.name;
                return (
                  <button
                    key={lang.name}
                    type="button"
                    onClick={() => {
                      onSelectLanguage(lang.name);
                      onNavigate('learn');
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-indigo-500 bg-[#121D3A]'
                        : 'border-slate-800 bg-[#0D162B] hover:border-slate-700 hover:bg-[#111C35]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-medium text-indigo-300">{lang.tag}</p>
                      <h3 className="mt-2 font-display text-lg font-semibold text-white">{lang.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">{lang.blurb}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-300">
                      Explore {lang.name}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-t border-slate-800/80 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl text-balance">
              Built to Teach Reasoning, Not Just Answers
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Designed for first-time learners and advancing students alike, combining calm pedagogy with practical coding tools.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-slate-800 bg-[#0D162B] p-6"
                  >
                    <Icon className="h-5 w-5 text-indigo-400" />
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">{feat.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{feat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="border-t border-slate-800/80 bg-[#0A1124] py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              A clear, unhurried four-stage learning loop that turns confusion into confident problem solving.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="rounded-xl border border-slate-800 bg-[#0D162B] p-6">
                  <h3 className="font-display text-base font-semibold text-indigo-300">{item.step}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-xl border border-slate-800 bg-[#0D162B] p-8">
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  Ready for your first guided lesson?
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Personalize your tutor in under a minute and begin with a gentle, jargon-free explanation.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartLearning}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {hasProfile ? 'Go to My Dashboard' : 'Personalize & Start'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-400">
          <span>AI Code Tutor · Personal AI Programming Teacher</span>
          <span>Structured Learning · Computational Thinking · Real Execution</span>
        </div>
      </footer>
    </div>
  );
}
