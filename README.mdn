# AI Code Tutor

**Learn to Code. Think Logically. Build Confidently.**

AI Code Tutor is a full-stack educational programming platform and personal AI computer science teacher designed to take students from complete beginner to confident problem solver. Rather than acting as a generic code generator, it guides learners through computational thinking, step-by-step dry runs, progressive logic hints, real code execution, and line-by-line debugging.

---

## Key Features

### 1. Personalized Onboarding & Student Profile
- Captures student name, educational qualification, academic year, experience level (`Complete Beginner`, `Beginner`, `Intermediate`, `Advanced`), preferred language, learning goals, and preferred pace (`Gentle & Thorough`, `Balanced`, `Accelerated`).
- Adapts all AI explanations, analogies, and feedback to the learner's current level.

### 2. Student Dashboard
- Tracks learning progress percentage, completed curriculum topics, solved and attempted practice problems, daily study streak, and recent activity.
- Highlights the recommended next curriculum topic and a daily coding challenge.

### 3. Learn Programming (8-Level Curriculum & 8-Step AI Teaching Engine)
- Supports **Java (default)**, **Python**, **C**, **C++**, and **JavaScript**.
- **8-Level Progressive Java Roadmap**:
  1. Programming Fundamentals
  2. Decision Making
  3. Loops
  4. Number-Based Problems
  5. Methods
  6. Arrays
  7. Object-Oriented Programming
  8. Advanced Concepts
- Every topic is taught through an **8-Step Methodology**:
  1. Concept Explanation (plain, jargon-free language)
  2. Real-Life Analogy
  3. Syntax Breakdown
  4. Simple Beginner Example
  5. Interactive Step-by-Step Dry Run (variable state table)
  6. Logic Development
  7. Independent Practice Exercise
  8. Personalized AI Evaluation

### 4. Logic Builder ("Build Your Logic")
- Guides students through problem decomposition: understanding the question, inputs, expected outputs, conditions, algorithm steps, rough logic, flowchart/pseudocode, and edge cases.
- Includes **"Don't Give Me the Code. Teach Me the Logic."** mode with **4 progressive hints** before revealing full code.

### 5. Interactive Code Playground
- Powered by **CodeMirror 6** with syntax highlighting, line numbers, auto-indentation, bracket matching, and autocompletion.
- Three-panel layout: Problem specification & custom `stdin` (left), Code editor & controls (right), Compilation/runtime output & test case results (bottom).
- Connects to a sandboxed server-side execution route (`/api/execute`) with strict timeouts and output limits:
  - **Live execution**: Python (`python3`), C (`gcc`), C++ (`g++`), and JavaScript (`node`).
  - **Honest runtime reporting**: If a compiler/runtime (such as `javac`/`java` in minimal containers) is unavailable on the host, the playground clearly reports the limitation instead of simulating fake output.

### 6. Debug My Code
- Supports four learning-focused debugging modes:
  - **Don't Fix It Yet. Give Me a Hint.**
  - **Find the Error**
  - **Explain the Error**
  - **Fix My Code**
- Identifies syntax, logical, and runtime issues with exact line references, root-cause explanations, simplest fixes, and dry-run traces.

### 7. Practice Problems Bank
- 20 curated problems across **11 categories** (`Basic programming`, `Number problems`, `Conditional statements`, `Loops`, `Patterns`, `Methods`, `One-dimensional arrays`, `Two-dimensional arrays`, `Strings`, `OOP`, `Searching and sorting`) and **3 difficulty tiers** (`Easy`, `Medium`, `Hard`).
- Includes sample and hidden test cases, configurable practice session sizes (`5`, `10`, `15`, `20`), and `Solved` / `Attempted` / `Unsolved` tracking.

### 8. AI Doubt Solver & Mock Coding Interview
- **AI Doubt Solver**: Conversational mentor for beginner-friendly conceptual questions with illustrative snippets and follow-up suggestions.
- **Mock Coding Interview**: Simulates structured technical interviews across approach discussion, live coding, edge-case probing, and a final evaluation scorecard.

### 9. Progress & Performance
- Level-by-level curriculum completion bars, problem difficulty breakdown, and persistent activity timeline synced via **Firebase Firestore** and **Google Authentication** (with seamless local-first support).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, CodeMirror 6, Lucide React
- **Backend**: Node.js, Express (`server.ts`), sandboxed `child_process.spawn` code runner
- **AI Integration**: Google Gemini API (`@google/genai`) server-side endpoints
- **Database & Auth**: Firebase Authentication (Google Sign-In) & Cloud Firestore

---

## Getting Started

### Prerequisites
- Node.js 20+ (tested on Node 22)
- Optional local compilers/runtimes for live code execution: `python3`, `gcc`, `g++`, and JDK (`javac`/`java`)
- A Google Gemini API key
- A Firebase project (Firestore + Google Auth enabled)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory based on `.env.example`:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

4. **Configure Firebase**
   Add your Firebase web app configuration in `firebase-applet-config.json` (including `projectId`, `appId`, `apiKey`, `authDomain`, `firestoreDatabaseId`) and deploy `firestore.rules` to your Firebase project.

5. **Run in development mode**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build
```bash
npm run build
NODE_ENV=production npm start
```

---

## Project Structure

```text
├── server.ts                    # Express server, Gemini AI endpoints & sandboxed code runner
├── firestore.rules              # Hardened owner-scoped Firestore security rules
├── firebase-blueprint.json      # Firestore schema blueprint
├── src/
│   ├── App.tsx                  # Main application shell & navigation
│   ├── types/tutor.ts           # Shared TypeScript interfaces
│   ├── data/
│   │   ├── curriculum.ts        # 8-level Java & multi-language roadmaps
│   │   └── practiceProblems.ts  # 20-problem bank with test cases & starter code
│   ├── lib/
│   │   ├── firebase.ts          # Firebase initialization & error helpers
│   │   └── tutorStorage.ts      # Firestore + local-first persistence layer
│   └── components/              # Modular views (Welcome, Onboarding, Dashboard, Curriculum, Logic Builder, Playground, Debug, Practice, Doubt Solver, Mock Interview, Progress)
```

---

## License

Apache-2.0
