import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SUPPORTED_LANGUAGES = new Set(['Java', 'Python', 'C', 'C++', 'JavaScript']);

function requireApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return false;
  }
  return true;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    return {
      status: 400,
      message: 'Unable to authenticate with Gemini API. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI tutor rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'AI request failed unexpectedly.',
  };
}

function buildStudentContext(profile: Record<string, unknown> | undefined): string {
  if (!profile) {
    return 'Student level: Beginner. Learning pace: Balanced. Preferred language: Java.';
  }
  const name = typeof profile.name === 'string' ? profile.name.slice(0, 80) : 'Student';
  const level = typeof profile.experienceLevel === 'string' ? profile.experienceLevel : 'Beginner';
  const pace = typeof profile.learningPace === 'string' ? profile.learningPace : 'Balanced';
  const goal = typeof profile.learningGoals === 'string' ? profile.learningGoals.slice(0, 200) : 'Master programming fundamentals';
  const lang = typeof profile.preferredLanguage === 'string' ? profile.preferredLanguage : 'Java';
  return `Student Name: ${name}. Experience Level: ${level}. Learning Pace: ${pace}. Preferred Language: ${lang}. Goal: ${goal}. Always match vocabulary and complexity strictly to ${level} level and ${pace} pace. Explain unfamiliar technical terms plainly.`;
}

function hasBinary(cmd: string): boolean {
  try {
    const res = spawnSync('which', [cmd], { encoding: 'utf8', timeout: 1500 });
    return res.status === 0 && res.stdout.trim().length > 0;
  } catch {
    return false;
  }
}

interface SpawnOutcome {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  durationMs: number;
  spawnError?: string;
}

const MAX_OUTPUT_BYTES = 32 * 1024;

function runProcess(
  command: string,
  args: string[],
  cwd: string,
  stdinText: string,
  timeoutMs: number
): Promise<SpawnOutcome> {
  return new Promise((resolve) => {
    const started = Date.now();
    let stdoutBuf = '';
    let stderrBuf = '';
    let truncatedOut = false;
    let truncatedErr = false;
    let timedOut = false;
    let settled = false;

    const child = spawn(command, args, {
      cwd,
      shell: false,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
        HOME: cwd,
        TMPDIR: cwd,
        LANG: 'C.UTF-8',
      },
    });

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdoutBuf.length < MAX_OUTPUT_BYTES) {
        stdoutBuf += chunk.toString('utf8');
        if (stdoutBuf.length >= MAX_OUTPUT_BYTES) {
          stdoutBuf = stdoutBuf.slice(0, MAX_OUTPUT_BYTES) + '\n[Output truncated at 32 KB]';
          truncatedOut = true;
        }
      } else if (!truncatedOut) {
        truncatedOut = true;
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (stderrBuf.length < MAX_OUTPUT_BYTES) {
        stderrBuf += chunk.toString('utf8');
        if (stderrBuf.length >= MAX_OUTPUT_BYTES) {
          stderrBuf = stderrBuf.slice(0, MAX_OUTPUT_BYTES) + '\n[Error output truncated at 32 KB]';
          truncatedErr = true;
        }
      } else if (!truncatedErr) {
        truncatedErr = true;
      }
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        exitCode: null,
        stdout: stdoutBuf,
        stderr: stderrBuf,
        timedOut: false,
        durationMs: Date.now() - started,
        spawnError: err.message,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        exitCode: code,
        stdout: stdoutBuf,
        stderr: stderrBuf,
        timedOut,
        durationMs: Date.now() - started,
      });
    });

    try {
      if (stdinText) {
        child.stdin.write(stdinText);
      }
      child.stdin.end();
    } catch {
      // Ignore stdin write errors if process already exited
    }
  });
}

function normalizeOutput(val: string): string {
  return val.replace(/\r\n/g, '\n').trim();
}

async function executeCodeSafely(
  language: string,
  code: string,
  stdinInput: string,
  testCases?: Array<{ input: string; expectedOutput: string; isHidden?: boolean }>
) {
  if (!SUPPORTED_LANGUAGES.has(language)) {
    return {
      status: 'validation_error',
      language,
      stdout: '',
      stderr: 'Unsupported language selected.',
      executionTimeMs: 0,
    };
  }

  if (language === 'Java') {
    const hasJavac = hasBinary('javac');
    const hasJava = hasBinary('java');
    if (!hasJavac || !hasJava) {
      return {
        status: 'runtime_unavailable',
        language,
        stdout: '',
        stderr: '',
        executionTimeMs: 0,
        message:
          'Java JDK (javac/java) is not installed in this server sandbox container. To preserve execution honesty, we never fabricate or AI-guess program output. You can run Python, C, C++, and JavaScript live right now, or use "Debug My Code" and "Evaluate My Lesson" for step-by-step Java analysis.',
      };
    }
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-tutor-'));
  try {
    let runCmd = '';
    let runArgs: string[] = [];

    if (language === 'Python') {
      if (!hasBinary('python3')) {
        return {
          status: 'runtime_unavailable',
          language,
          stdout: '',
          stderr: '',
          executionTimeMs: 0,
          message: 'Python 3 runtime is not available on this server.',
        };
      }
      const filePath = path.join(workDir, 'main.py');
      fs.writeFileSync(filePath, code, 'utf8');
      runCmd = 'python3';
      runArgs = ['-I', '-B', filePath];
    } else if (language === 'JavaScript') {
      const filePath = path.join(workDir, 'main.mjs');
      fs.writeFileSync(filePath, code, 'utf8');
      runCmd = process.execPath;
      runArgs = [filePath];
    } else if (language === 'C') {
      if (!hasBinary('gcc')) {
        return {
          status: 'runtime_unavailable',
          language,
          stdout: '',
          stderr: '',
          executionTimeMs: 0,
          message: 'GCC C compiler is not installed on this server.',
        };
      }
      const srcPath = path.join(workDir, 'main.c');
      const binPath = path.join(workDir, 'main');
      fs.writeFileSync(srcPath, code, 'utf8');
      const compile = await runProcess('gcc', ['-O2', '-Wall', srcPath, '-o', binPath, '-lm'], workDir, '', 6000);
      if (compile.timedOut) {
        return {
          status: 'timeout',
          language,
          stdout: '',
          stderr: 'Compilation timed out after 6 seconds.',
          executionTimeMs: compile.durationMs,
        };
      }
      if (compile.exitCode !== 0) {
        return {
          status: 'compile_error',
          language,
          stdout: compile.stdout,
          stderr: compile.stderr || 'C compilation failed.',
          executionTimeMs: compile.durationMs,
        };
      }
      runCmd = binPath;
      runArgs = [];
    } else if (language === 'C++') {
      if (!hasBinary('g++')) {
        return {
          status: 'runtime_unavailable',
          language,
          stdout: '',
          stderr: '',
          executionTimeMs: 0,
          message: 'G++ C++ compiler is not installed on this server.',
        };
      }
      const srcPath = path.join(workDir, 'main.cpp');
      const binPath = path.join(workDir, 'main');
      fs.writeFileSync(srcPath, code, 'utf8');
      const compile = await runProcess('g++', ['-std=c++17', '-O2', '-Wall', srcPath, '-o', binPath], workDir, '', 6000);
      if (compile.timedOut) {
        return {
          status: 'timeout',
          language,
          stdout: '',
          stderr: 'Compilation timed out after 6 seconds.',
          executionTimeMs: compile.durationMs,
        };
      }
      if (compile.exitCode !== 0) {
        return {
          status: 'compile_error',
          language,
          stdout: compile.stdout,
          stderr: compile.stderr || 'C++ compilation failed.',
          executionTimeMs: compile.durationMs,
        };
      }
      runCmd = binPath;
      runArgs = [];
    } else if (language === 'Java') {
      const srcPath = path.join(workDir, 'Main.java');
      fs.writeFileSync(srcPath, code, 'utf8');
      const compile = await runProcess('javac', [srcPath], workDir, '', 6000);
      if (compile.exitCode !== 0) {
        return {
          status: 'compile_error',
          language,
          stdout: compile.stdout,
          stderr: compile.stderr || 'Java compilation failed.',
          executionTimeMs: compile.durationMs,
        };
      }
      runCmd = 'java';
      runArgs = ['-Xmx128m', '-cp', workDir, 'Main'];
    }

    if (Array.isArray(testCases) && testCases.length > 0) {
      const cappedCases = testCases.slice(0, 10);
      const testResults = [];
      let totalMs = 0;
      let firstRuntimeErr = '';
      let anyTimeout = false;

      for (let i = 0; i < cappedCases.length; i += 1) {
        const tc = cappedCases[i];
        const outcome = await runProcess(runCmd, runArgs, workDir, tc.input ?? '', 3000);
        totalMs += outcome.durationMs;
        if (outcome.timedOut) {
          anyTimeout = true;
        }
        if (outcome.exitCode !== 0 && !firstRuntimeErr) {
          firstRuntimeErr = outcome.stderr || `Exited with status ${outcome.exitCode}`;
        }
        const passed =
          !outcome.timedOut &&
          outcome.exitCode === 0 &&
          normalizeOutput(outcome.stdout) === normalizeOutput(tc.expectedOutput ?? '');
        testResults.push({
          index: i + 1,
          input: tc.isHidden ? '[Hidden test input]' : tc.input,
          expectedOutput: tc.isHidden ? '[Hidden expected output]' : tc.expectedOutput,
          actualOutput: outcome.timedOut ? 'Timed out (3s limit)' : outcome.stdout.trimEnd(),
          passed,
          stderr: outcome.stderr,
          executionTimeMs: outcome.durationMs,
          isHidden: Boolean(tc.isHidden),
        });
      }

      const allPassed = testResults.every((r) => r.passed);
      return {
        status: anyTimeout ? 'timeout' : firstRuntimeErr ? 'runtime_error' : 'success',
        language,
        stdout: testResults[0]?.actualOutput || '',
        stderr: firstRuntimeErr,
        executionTimeMs: totalMs,
        testResults,
        allPassed,
      };
    }

    const single = await runProcess(runCmd, runArgs, workDir, stdinInput, 3000);
    if (single.timedOut) {
      return {
        status: 'timeout',
        language,
        stdout: single.stdout,
        stderr: 'Execution exceeded the 3-second time limit. Check for infinite loops.',
        executionTimeMs: single.durationMs,
      };
    }
    if (single.spawnError || single.exitCode !== 0) {
      return {
        status: 'runtime_error',
        language,
        stdout: single.stdout,
        stderr: single.stderr || single.spawnError || `Program exited with code ${single.exitCode}`,
        executionTimeMs: single.durationMs,
      };
    }
    return {
      status: 'success',
      language,
      stdout: single.stdout,
      stderr: single.stderr,
      executionTimeMs: single.durationMs,
    };
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup failures in tmpdir
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      runtimes: {
        Java: hasBinary('javac') && hasBinary('java'),
        Python: hasBinary('python3'),
        C: hasBinary('gcc'),
        'C++': hasBinary('g++'),
        JavaScript: true,
      },
    });
  });

  app.post('/api/execute', async (req: Request, res: Response) => {
    try {
      const { language, code, stdin, testCases } = req.body ?? {};
      if (typeof language !== 'string' || typeof code !== 'string') {
        res.status(400).json({ status: 'validation_error', stderr: 'Language and code are required.' });
        return;
      }
      if (code.length > 25000) {
        res.status(400).json({ status: 'validation_error', stderr: 'Code exceeds 25,000 character safety limit.' });
        return;
      }
      const safeStdin = typeof stdin === 'string' ? stdin.slice(0, 4096) : '';
      const safeCases = Array.isArray(testCases)
        ? testCases.slice(0, 10).map((t) => ({
            input: typeof t?.input === 'string' ? t.input.slice(0, 2048) : '',
            expectedOutput: typeof t?.expectedOutput === 'string' ? t.expectedOutput.slice(0, 2048) : '',
            isHidden: Boolean(t?.isHidden),
          }))
        : undefined;

      const result = await executeCodeSafely(language, code, safeStdin, safeCases);
      res.json(result);
    } catch (err) {
      res.status(500).json({
        status: 'runtime_error',
        stderr: err instanceof Error ? err.message : 'Execution server error.',
      });
    }
  });

  app.post('/api/ai/teach', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    try {
      const { topicTitle, levelTitle, language, profile } = req.body ?? {};
      if (typeof topicTitle !== 'string' || typeof language !== 'string') {
        res.status(400).json({ error: 'topicTitle and language are required.' });
        return;
      }

      const studentContext = buildStudentContext(profile);
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Teach the programming topic "${topicTitle}" (from "${levelTitle || 'Programming Curriculum'}") in ${language}.
Follow the 8-step CS teaching methodology strictly:
1. Concept Explanation (simple, jargon-free language; define any new term)
2. Real-Life Analogy (everyday relatable example)
3. Syntax (clear template + explanation of each part)
4. Simple Example (clean beginner-friendly ${language} program, minimal variables, straightforward approach)
5. Dry Run (step-by-step trace showing line executed, variable values at that moment, and why execution moves next)
6. Logic Development (how to think through a problem using this concept before writing code)
7. Practice Question (one independent exercise with starter code and expected output)

${studentContext}`,
        config: {
          systemInstruction:
            'You are an extraordinary, patient Computer Science professor. Never overwhelm beginners, never jump to clever/advanced tricks when a clear loop or condition teaches better, and always explain WHY each construct is used and in what order lines execute.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topicTitle: { type: Type.STRING },
              conceptExplanation: { type: Type.STRING },
              realLifeAnalogy: { type: Type.STRING },
              syntax: { type: Type.STRING },
              syntaxExplanation: { type: Type.ARRAY, items: { type: Type.STRING } },
              simpleExampleCode: { type: Type.STRING },
              simpleExampleExplanation: { type: Type.STRING },
              dryRun: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    line: { type: Type.STRING },
                    variables: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                },
              },
              logicDevelopment: { type: Type.ARRAY, items: { type: Type.STRING } },
              practiceQuestion: { type: Type.STRING },
              practiceStarterCode: { type: Type.STRING },
              practiceExpectedOutput: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/evaluate-lesson', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    try {
      const { topicTitle, practiceQuestion, expectedOutput, studentCode, language, profile } = req.body ?? {};
      const studentContext = buildStudentContext(profile);

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Evaluate the student's practice attempt for topic "${topicTitle}" in ${language}.
Practice Question: ${practiceQuestion}
Expected Output: ${expectedOutput || 'As described in question'}
Student Code:
\`\`\`${language}
${studentCode}
\`\`\`
${studentContext}

Provide Step 8 Evaluation:
- Acknowledge what they did right first.
- Identify any syntax, logic, or edge-case mistake gently.
- Adapt your explanation specifically to the mistake they made.
- Provide the simplest clean improved solution.`,
        config: {
          systemInstruction:
            'You are a supportive CS teacher evaluating a student exercise. Be encouraging, pinpoint exact mistakes clearly, and keep explanations aligned to the student experience level.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              feedbackTitle: { type: Type.STRING },
              whatYouDidWell: { type: Type.STRING },
              mistakesOrImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
              adaptedExplanation: { type: Type.STRING },
              improvedCode: { type: Type.STRING },
            },
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/logic-guide', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    try {
      const { problemPrompt, language, teachLogicOnly, revealCode, studentAttempt, profile } = req.body ?? {};
      if (typeof problemPrompt !== 'string' || !problemPrompt.trim()) {
        res.status(400).json({ error: 'Please describe or choose a programming problem.' });
        return;
      }

      const studentContext = buildStudentContext(profile);
      const codeRule =
        teachLogicOnly && !revealCode
          ? 'CRITICAL: The student selected "Don\'t Give Me the Code. Teach Me the Logic." Do NOT include full solution code in solutionCode—set solutionCode to an empty string "". Focus strictly on structured reasoning, dry-run thinking, pseudocode, and the 4 progressive hints.'
          : `Include clean, beginner-friendly ${language} code in solutionCode AND a step-by-step dryRun trace.`;

      const attemptContext = studentAttempt
        ? `The student wrote these rough logical steps / pseudocode to check:\n${studentAttempt}\nAddress their reasoning directly in roughLogic and edgeCases.`
        : '';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Guide the student through "Build Your Logic" for this problem:
"${problemPrompt}"
Target Language: ${language}
${studentContext}
${attemptContext}
${codeRule}

Provide all structured phases:
1. understandQuestion
2. identifiedInput
3. expectedOutput
4. conditions (array)
5. algorithmSteps (array of clear ordered steps)
6. roughLogic (human thought process)
7. pseudocodeOrFlow (clean indented pseudocode + ASCII/text flowchart arrows)
8. hints: EXACTLY 4 progressive hints:
   - Hint 1: Help understand the question
   - Hint 2: Suggest the required concept
   - Hint 3: Guide the algorithm
   - Hint 4: Explain the next logical step
9. edgeCases (array of test cases to verify)
10. solutionCode and dryRun (only if allowed by rule above).`,
        config: {
          systemInstruction:
            'You are a computational thinking mentor. Teach students how to decompose problems from input/output/conditions into algorithms before touching syntax.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              understandQuestion: { type: Type.STRING },
              identifiedInput: { type: Type.STRING },
              expectedOutput: { type: Type.STRING },
              conditions: { type: Type.ARRAY, items: { type: Type.STRING } },
              algorithmSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              roughLogic: { type: Type.STRING },
              pseudocodeOrFlow: { type: Type.STRING },
              hints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    level: { type: Type.INTEGER },
                    label: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                },
              },
              solutionCode: { type: Type.STRING },
              dryRun: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    line: { type: Type.STRING },
                    variables: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                },
              },
              edgeCases: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      if (teachLogicOnly && !revealCode) {
        parsed.solutionCode = '';
      }
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/debug', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    try {
      const { code, language, mode, compilerError, profile } = req.body ?? {};
      if (typeof code !== 'string' || !code.trim()) {
        res.status(400).json({ error: 'Please paste code to debug.' });
        return;
      }

      const studentContext = buildStudentContext(profile);
      const modeInstruction =
        mode === 'hint'
          ? 'Mode: HINT ONLY ("Don\'t Fix It Yet. Give Me a Hint."). Point to the relevant line and explain WHY the mistake happens, give a strong guiding hint, and leave correctedCode empty "".'
          : mode === 'find'
            ? 'Mode: FIND THE ERROR. Locate every syntax, logical, or runtime issue, cite the line number, and summarize clearly without rewriting the entire file unnecessarily.'
            : mode === 'explain'
              ? 'Mode: EXPLAIN THE ERROR. Focus deeply on WHY the error occurs and trace the faulty execution flow so the student truly understands the root cause.'
              : 'Mode: FIX MY CODE. Provide the simplest minimal correction, explain why the fix works, and include a clear dry run of the corrected code.';

      const numberedCode = code
        .split('\n')
        .map((line: string, i: number) => `${i + 1}: ${line}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this ${language} code (with 1-indexed line numbers):
\`\`\`${language}
${numberedCode}
\`\`\`
${compilerError ? `Observed compiler/runtime message:\n${compilerError}\n` : ''}
${modeInstruction}
${studentContext}`,
        config: {
          systemInstruction:
            'You are an expert programming debugger and teacher. Read the entire code carefully, pinpoint exact line numbers, distinguish syntax vs logical vs runtime errors, and explain simply without rewriting code unnecessarily.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              errorType: { type: Type.STRING },
              relevantLine: { type: Type.INTEGER, nullable: true },
              whyItOccurs: { type: Type.STRING },
              hint: { type: Type.STRING },
              simplestCorrection: { type: Type.STRING },
              correctedCode: { type: Type.STRING },
              correctedExplanation: { type: Type.STRING },
              dryRun: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    line: { type: Type.STRING },
                    variables: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      if (mode === 'hint') {
        parsed.correctedCode = '';
      }
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/doubt', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    try {
      const { messages, language, profile } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Ask a programming question to get started.' });
        return;
      }

      const studentContext = buildStudentContext(profile);
      const historyText = messages
        .slice(-10)
        .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Conversation so far (Current language focus: ${language}):
${historyText}

${studentContext}
Answer the student's latest doubt clearly like a personal CS teacher: simple language, intuitive explanation, optional short illustrative code snippet if helpful, and 2-3 smart follow-up questions they might want to ask next.`,
        config: {
          systemInstruction:
            'You are AI Code Tutor, a warm, crystal-clear computer science mentor. Never make the student feel silly for asking basic questions. Define terms before using them.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              codeSnippet: { type: Type.STRING },
              followUpSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/interview', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    try {
      const { action, difficulty, topicFocus, language, history, codeSubmission, profile } = req.body ?? {};
      const studentContext = buildStudentContext(profile);

      const transcript = Array.isArray(history)
        ? history
            .slice(-12)
            .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`)
            .join('\n\n')
        : '';

      const prompt =
        action === 'start'
          ? `Start a realistic, encouraging mock coding interview in ${language}.
Difficulty: ${difficulty || 'Beginner'}.
Topic focus: ${topicFocus || 'Loops and Problem Solving'}.
${studentContext}
Give the problem title, concise clear problem prompt, sample input/output, and ask the candidate to first explain their approach or clarifying questions before writing code. Set phase to "approach".`
          : action === 'finish'
            ? `Review the candidate's full mock interview transcript and final code submission, and deliver a supportive structured evaluation.
Transcript:
${transcript}
Final Code (${language}):
\`\`\`${language}
${codeSubmission || '(No code submitted)'}
\`\`\`
${studentContext}
Set phase to "completed" and fill feedback (strengths, improvements, complexityNote, readinessLevel).`
            : `Continue the mock coding interview.
Transcript:
${transcript}
Candidate's current code (${language}):
\`\`\`${language}
${codeSubmission || '(Not written yet)'}
\`\`\`
${studentContext}
Respond as a realistic technical interviewer: guide them gently if they are stuck, ask a probing edge-case or complexity follow-up, or ask them to code their approach. Set phase to "approach", "coding", or "review".`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a supportive technical interviewer coaching a student. Keep questions concrete, encourage thinking out loud, and evaluate clarity, logic, edge cases, and code correctness.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              interviewerMessage: { type: Type.STRING },
              phase: { type: Type.STRING },
              problemTitle: { type: Type.STRING },
              problemPrompt: { type: Type.STRING },
              sampleInput: { type: Type.STRING },
              sampleOutput: { type: Type.STRING },
              feedback: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                  complexityNote: { type: Type.STRING },
                  readinessLevel: { type: Type.STRING },
                },
              },
            },
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Code Tutor server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
