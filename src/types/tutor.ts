export type Language = 'Java' | 'Python' | 'C' | 'C++' | 'JavaScript';

export type ExperienceLevel =
  | 'Complete Beginner'
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced';

export type LearningPace = 'Gentle & Thorough' | 'Balanced' | 'Accelerated';

export type AppSection =
  | 'welcome'
  | 'onboarding'
  | 'dashboard'
  | 'learn'
  | 'logic'
  | 'practice'
  | 'playground'
  | 'debug'
  | 'doubt'
  | 'interview'
  | 'progress';

export interface StudentProfile {
  uid: string;
  name: string;
  qualification: string;
  academicYear: string;
  experienceLevel: ExperienceLevel;
  preferredLanguage: Language;
  learningGoals: string;
  learningPace: LearningPace;
  completedTopics: string[];
  solvedProblemIds: string[];
  attemptedProblemIds: string[];
  streakDays: number;
  lastActiveDate: string;
  totalRuns: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ActivityType =
  | 'lesson_completed'
  | 'problem_solved'
  | 'problem_attempted'
  | 'code_executed'
  | 'debug_session'
  | 'logic_session'
  | 'interview_completed'
  | 'doubt_asked';

export interface LearningActivity {
  id: string;
  uid: string;
  type: ActivityType;
  title: string;
  detail: string;
  language: string;
  createdAtMs: number;
}

export interface CurriculumTopic {
  id: string;
  level: number;
  levelTitle: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface PracticeProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category:
    | 'Basic programming'
    | 'Number problems'
    | 'Conditional statements'
    | 'Loops'
    | 'Patterns'
    | 'Methods'
    | 'One-dimensional arrays'
    | 'Two-dimensional arrays'
    | 'Strings'
    | 'OOP'
    | 'Searching and sorting';
  topics: string[];
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  testCases: TestCase[];
  starterCode: Record<Language, string>;
}

export interface DryRunStep {
  stepNumber: number;
  line: string;
  variables: string;
  explanation: string;
}

export interface TaughtLesson {
  topicTitle: string;
  conceptExplanation: string;
  realLifeAnalogy: string;
  syntax: string;
  syntaxExplanation: string[];
  simpleExampleCode: string;
  simpleExampleExplanation: string;
  dryRun: DryRunStep[];
  logicDevelopment: string[];
  practiceQuestion: string;
  practiceStarterCode: string;
  practiceExpectedOutput: string;
}

export interface LessonEvaluation {
  isCorrect: boolean;
  feedbackTitle: string;
  whatYouDidWell: string;
  mistakesOrImprovements: string[];
  adaptedExplanation: string;
  improvedCode: string;
}

export interface LogicGuideResponse {
  understandQuestion: string;
  identifiedInput: string;
  expectedOutput: string;
  conditions: string[];
  algorithmSteps: string[];
  roughLogic: string;
  pseudocodeOrFlow: string;
  hints: {
    level: number;
    label: string;
    content: string;
  }[];
  solutionCode?: string;
  dryRun?: DryRunStep[];
  edgeCases: string[];
}

export interface DebugAnalysis {
  summary: string;
  errorType: string;
  relevantLine: number | null;
  whyItOccurs: string;
  hint: string;
  simplestCorrection: string;
  correctedCode?: string;
  correctedExplanation?: string;
  dryRun?: DryRunStep[];
}

export interface ExecutionTestResult {
  index: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  stderr: string;
  executionTimeMs: number;
  isHidden?: boolean;
}

export interface CodeExecutionResult {
  status:
    | 'success'
    | 'compile_error'
    | 'runtime_error'
    | 'timeout'
    | 'runtime_unavailable'
    | 'validation_error';
  language: Language;
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  message?: string;
  testResults?: ExecutionTestResult[];
  allPassed?: boolean;
}

export interface DoubtMessage {
  id: string;
  role: 'user' | 'tutor';
  content: string;
  codeSnippet?: string;
  followUpSuggestions?: string[];
}

export interface InterviewTurnResponse {
  interviewerMessage: string;
  phase: 'clarify' | 'approach' | 'coding' | 'review' | 'completed';
  problemTitle?: string;
  problemPrompt?: string;
  sampleInput?: string;
  sampleOutput?: string;
  feedback?: {
    strengths: string[];
    improvements: string[];
    complexityNote: string;
    readinessLevel: string;
  };
}
