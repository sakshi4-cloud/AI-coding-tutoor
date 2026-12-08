import type { CurriculumTopic, Language } from '../types/tutor';

export interface CurriculumLevel {
  level: number;
  title: string;
  description: string;
  topics: CurriculumTopic[];
}

export const JAVA_CURRICULUM: CurriculumLevel[] = [
  {
    level: 1,
    title: 'Programming Fundamentals',
    description: 'Build your mental model of how programs store data, read input, and run line by line.',
    topics: [
      { id: 'java-1-intro', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Introduction to programming', summary: 'How computers follow instructions step by step.', estimatedMinutes: 10 },
      { id: 'java-1-structure', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Structure of a Java program', summary: 'Classes, blocks, statements, and why Java organizes code this way.', estimatedMinutes: 12 },
      { id: 'java-1-main', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Main method', summary: 'The entry point where execution always begins.', estimatedMinutes: 10 },
      { id: 'java-1-variables', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Variables', summary: 'Named boxes in memory that hold and update values.', estimatedMinutes: 12 },
      { id: 'java-1-datatypes', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Data types', summary: 'Choosing int, double, char, boolean, and String properly.', estimatedMinutes: 15 },
      { id: 'java-1-io', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Input and output', summary: 'Printing results and reading user input with Scanner.', estimatedMinutes: 15 },
      { id: 'java-1-operators', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Operators', summary: 'Arithmetic, comparison, and logical operators in action.', estimatedMinutes: 14 },
      { id: 'java-1-casting', level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Type conversion', summary: 'Implicit widening vs explicit casting without losing data.', estimatedMinutes: 12 },
    ],
  },
  {
    level: 2,
    title: 'Decision Making',
    description: 'Teach your program to evaluate conditions and choose different paths logically.',
    topics: [
      { id: 'java-2-if', level: 2, levelTitle: 'Level 2: Decision Making', title: 'if statement', summary: 'Running code only when a condition holds true.', estimatedMinutes: 12 },
      { id: 'java-2-ifelse', level: 2, levelTitle: 'Level 2: Decision Making', title: 'if-else', summary: 'Handling two mutually exclusive outcomes cleanly.', estimatedMinutes: 12 },
      { id: 'java-2-elseif', level: 2, levelTitle: 'Level 2: Decision Making', title: 'else-if ladder', summary: 'Evaluating multiple ordered conditions one by one.', estimatedMinutes: 15 },
      { id: 'java-2-nested', level: 2, levelTitle: 'Level 2: Decision Making', title: 'Nested if', summary: 'Checking dependent conditions inside another decision.', estimatedMinutes: 15 },
      { id: 'java-2-switch', level: 2, levelTitle: 'Level 2: Decision Making', title: 'switch statement', summary: 'Clean multi-way branching on exact values.', estimatedMinutes: 15 },
    ],
  },
  {
    level: 3,
    title: 'Loops',
    description: 'Repeat actions cleanly, control iterations, and reason about loop boundaries.',
    topics: [
      { id: 'java-3-for', level: 3, levelTitle: 'Level 3: Loops', title: 'for loop', summary: 'Counter-controlled repetition when iteration count is known.', estimatedMinutes: 15 },
      { id: 'java-3-while', level: 3, levelTitle: 'Level 3: Loops', title: 'while loop', summary: 'Condition-controlled repetition while a rule stays true.', estimatedMinutes: 15 },
      { id: 'java-3-dowhile', level: 3, levelTitle: 'Level 3: Loops', title: 'do-while loop', summary: 'Guaranteeing at least one execution before checking.', estimatedMinutes: 12 },
      { id: 'java-3-nested', level: 3, levelTitle: 'Level 3: Loops', title: 'Nested loops', summary: 'Understanding outer rows and inner columns.', estimatedMinutes: 18 },
      { id: 'java-3-break', level: 3, levelTitle: 'Level 3: Loops', title: 'Break and continue', summary: 'Exiting early or skipping a single iteration safely.', estimatedMinutes: 12 },
      { id: 'java-3-patterns', level: 3, levelTitle: 'Level 3: Loops', title: 'Pattern programming', summary: 'Turning row-and-column symmetry into clean nested loops.', estimatedMinutes: 20 },
    ],
  },
  {
    level: 4,
    title: 'Number-Based Problems',
    description: 'Master classical algorithmic thinking using digits, divisibility, and loop invariants.',
    topics: [
      { id: 'java-4-reverse', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Reverse a number', summary: 'Extracting last digits with modulo 10 and rebuilding.', estimatedMinutes: 15 },
      { id: 'java-4-palindrome', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Palindrome number', summary: 'Preserving the original value to compare with its reverse.', estimatedMinutes: 15 },
      { id: 'java-4-prime', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Prime number', summary: 'Testing divisors systematically and optimizing bounds.', estimatedMinutes: 18 },
      { id: 'java-4-armstrong', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Armstrong number', summary: 'Counting digits and summing powered digit values.', estimatedMinutes: 18 },
      { id: 'java-4-perfect', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Perfect number', summary: 'Summing proper divisors and verifying equality.', estimatedMinutes: 15 },
      { id: 'java-4-sumdigits', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Sum of digits', summary: 'Accumulating digit values cleanly until zero remains.', estimatedMinutes: 12 },
      { id: 'java-4-factorial', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Factorial', summary: 'Multiplicative accumulation and overflow awareness.', estimatedMinutes: 12 },
      { id: 'java-4-gcdlcm', level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'GCD and LCM', summary: 'Euclidean step-by-step reduction and product relation.', estimatedMinutes: 18 },
    ],
  },
  {
    level: 5,
    title: 'Methods',
    description: 'Break large problems into reusable, testable building blocks with clear inputs and outputs.',
    topics: [
      { id: 'java-5-decl', level: 5, levelTitle: 'Level 5: Methods', title: 'Method declaration', summary: 'Defining method signatures, return types, and names.', estimatedMinutes: 14 },
      { id: 'java-5-call', level: 5, levelTitle: 'Level 5: Methods', title: 'Method calling', summary: 'How control jumps into a method and returns.', estimatedMinutes: 14 },
      { id: 'java-5-params', level: 5, levelTitle: 'Level 5: Methods', title: 'Parameters and arguments', summary: 'Passing values safely into functions.', estimatedMinutes: 15 },
      { id: 'java-5-return', level: 5, levelTitle: 'Level 5: Methods', title: 'Return values', summary: 'Sending computed results back to the caller.', estimatedMinutes: 14 },
      { id: 'java-5-overload', level: 5, levelTitle: 'Level 5: Methods', title: 'Method overloading', summary: 'Same intent, different parameter lists.', estimatedMinutes: 15 },
      { id: 'java-5-scope', level: 5, levelTitle: 'Level 5: Methods', title: 'Scope of variables', summary: 'Where variables live and when memory releases them.', estimatedMinutes: 15 },
    ],
  },
  {
    level: 6,
    title: 'Arrays',
    description: 'Store collections in contiguous memory, search, update, sort, and manipulate 2D grids.',
    topics: [
      { id: 'java-6-1d', level: 6, levelTitle: 'Level 6: Arrays', title: 'One-dimensional arrays', summary: 'Zero-based indexing, declaration, and fixed length.', estimatedMinutes: 15 },
      { id: 'java-6-traversal', level: 6, levelTitle: 'Level 6: Arrays', title: 'Array traversal', summary: 'Visiting every element cleanly without out-of-bounds bugs.', estimatedMinutes: 15 },
      { id: 'java-6-searching', level: 6, levelTitle: 'Level 6: Arrays', title: 'Searching', summary: 'Linear search and binary search intuition.', estimatedMinutes: 20 },
      { id: 'java-6-insdel', level: 6, levelTitle: 'Level 6: Arrays', title: 'Insertion and deletion', summary: 'Shifting elements carefully to keep order intact.', estimatedMinutes: 20 },
      { id: 'java-6-sorting', level: 6, levelTitle: 'Level 6: Arrays', title: 'Sorting', summary: 'Bubble and selection sort step-by-step swaps.', estimatedMinutes: 22 },
      { id: 'java-6-2d', level: 6, levelTitle: 'Level 6: Arrays', title: 'Two-dimensional arrays', summary: 'Grids indexed by row and column.', estimatedMinutes: 18 },
      { id: 'java-6-matrix', level: 6, levelTitle: 'Level 6: Arrays', title: 'Matrix operations', summary: 'Matrix addition, transpose, and boundary traversals.', estimatedMinutes: 22 },
    ],
  },
  {
    level: 7,
    title: 'Object-Oriented Programming',
    description: 'Model real-world systems using blueprints, state protection, and clean abstractions.',
    topics: [
      { id: 'java-7-classes', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Classes and objects', summary: 'Blueprints vs concrete instances in memory.', estimatedMinutes: 18 },
      { id: 'java-7-constructors', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Constructors', summary: 'Initializing objects reliably at creation time.', estimatedMinutes: 16 },
      { id: 'java-7-encapsulation', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Encapsulation', summary: 'Protecting object state with private fields and methods.', estimatedMinutes: 18 },
      { id: 'java-7-inheritance', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Inheritance', summary: 'Reusing and extending behavior via is-a relationships.', estimatedMinutes: 20 },
      { id: 'java-7-polymorphism', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Polymorphism', summary: 'One interface, specialized runtime behaviors.', estimatedMinutes: 22 },
      { id: 'java-7-abstraction', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Abstraction', summary: 'Hiding internal complexity behind essential contracts.', estimatedMinutes: 18 },
      { id: 'java-7-interfaces', level: 7, levelTitle: 'Level 7: Object-Oriented Programming', title: 'Interfaces', summary: 'Defining pure capability contracts across classes.', estimatedMinutes: 20 },
    ],
  },
  {
    level: 8,
    title: 'Advanced Concepts',
    description: 'Write resilient, production-ready programs using strings, error handling, and core structures.',
    topics: [
      { id: 'java-8-strings', level: 8, levelTitle: 'Level 8: Advanced Concepts', title: 'Strings', summary: 'Immutability, character inspection, and StringBuilder.', estimatedMinutes: 18 },
      { id: 'java-8-exceptions', level: 8, levelTitle: 'Level 8: Advanced Concepts', title: 'Exception handling', summary: 'Catching runtime errors gracefully with try-catch.', estimatedMinutes: 18 },
      { id: 'java-8-collections', level: 8, levelTitle: 'Level 8: Advanced Concepts', title: 'Collections', summary: 'ArrayList, HashMap, and HashSet essentials.', estimatedMinutes: 22 },
      { id: 'java-8-files', level: 8, levelTitle: 'Level 8: Advanced Concepts', title: 'File handling', summary: 'Reading and writing persistent files safely.', estimatedMinutes: 18 },
      { id: 'java-8-ds', level: 8, levelTitle: 'Level 8: Advanced Concepts', title: 'Basic data structures', summary: 'Stacks, queues, and linked nodes from scratch.', estimatedMinutes: 25 },
    ],
  },
];

function buildAdaptedCurriculum(lang: Language): CurriculumLevel[] {
  if (lang === 'Java') return JAVA_CURRICULUM;

  const isPython = lang === 'Python';
  const isC = lang === 'C';
  const isCpp = lang === 'C++';

  return [
    {
      level: 1,
      title: 'Programming Fundamentals',
      description: `Core building blocks, variables, types, and input/output in ${lang}.`,
      topics: [
        { id: `${lang}-1-intro`, level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Introduction to programming', summary: 'How programs transform input into output step by step.', estimatedMinutes: 10 },
        { id: `${lang}-1-structure`, level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: `Structure of a ${lang} program`, summary: isPython ? 'Indentation, top-level execution, and readability.' : `Headers, main entry point, and statement structure in ${lang}.`, estimatedMinutes: 12 },
        { id: `${lang}-1-variables`, level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Variables and data types', summary: 'Storing integers, decimals, text, and booleans.', estimatedMinutes: 14 },
        { id: `${lang}-1-io`, level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Input and output', summary: `Reading user input and formatting clean output in ${lang}.`, estimatedMinutes: 14 },
        { id: `${lang}-1-operators`, level: 1, levelTitle: 'Level 1: Programming Fundamentals', title: 'Operators and type conversion', summary: 'Arithmetic, comparison, logic, and safe casting.', estimatedMinutes: 14 },
      ],
    },
    {
      level: 2,
      title: 'Decision Making',
      description: 'Branching logic with clear conditions.',
      topics: [
        { id: `${lang}-2-if`, level: 2, levelTitle: 'Level 2: Decision Making', title: 'if and if-else statements', summary: 'Evaluating boolean conditions and branching cleanly.', estimatedMinutes: 12 },
        { id: `${lang}-2-ladder`, level: 2, levelTitle: 'Level 2: Decision Making', title: 'Multi-branch conditions', summary: isPython ? 'if-elif-else chains.' : 'else-if ladders and switch statements.', estimatedMinutes: 15 },
        { id: `${lang}-2-nested`, level: 2, levelTitle: 'Level 2: Decision Making', title: 'Nested conditions', summary: 'Combining rules cleanly without tangled branches.', estimatedMinutes: 15 },
      ],
    },
    {
      level: 3,
      title: 'Loops',
      description: 'Iteration, nested loops, and pattern problems.',
      topics: [
        { id: `${lang}-3-for`, level: 3, levelTitle: 'Level 3: Loops', title: 'for loops', summary: 'Iterating over ranges and known counts.', estimatedMinutes: 15 },
        { id: `${lang}-3-while`, level: 3, levelTitle: 'Level 3: Loops', title: 'while loops', summary: 'Repeating until a stopping condition is reached.', estimatedMinutes: 15 },
        { id: `${lang}-3-nested`, level: 3, levelTitle: 'Level 3: Loops', title: 'Nested loops & patterns', summary: 'Row-column reasoning for grids and star patterns.', estimatedMinutes: 20 },
        { id: `${lang}-3-control`, level: 3, levelTitle: 'Level 3: Loops', title: 'break and continue', summary: 'Controlling early exit and step skipping.', estimatedMinutes: 12 },
      ],
    },
    {
      level: 4,
      title: 'Number-Based Problems',
      description: 'Classic digit and divisibility algorithms.',
      topics: [
        { id: `${lang}-4-reverse`, level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Reverse & palindrome numbers', summary: 'Modulo digit extraction and comparison.', estimatedMinutes: 15 },
        { id: `${lang}-4-prime`, level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Prime & perfect numbers', summary: 'Divisor checks and boundary optimization.', estimatedMinutes: 18 },
        { id: `${lang}-4-digits`, level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'Sum of digits, Armstrong & factorial', summary: 'Loop accumulators and edge cases.', estimatedMinutes: 18 },
        { id: `${lang}-4-gcd`, level: 4, levelTitle: 'Level 4: Number-Based Problems', title: 'GCD and LCM', summary: 'Euclidean algorithm step by step.', estimatedMinutes: 16 },
      ],
    },
    {
      level: 5,
      title: 'Functions & Scope',
      description: 'Modularizing logic into clean reusable functions.',
      topics: [
        { id: `${lang}-5-def`, level: 5, levelTitle: 'Level 5: Functions & Scope', title: 'Defining and calling functions', summary: 'Parameters, return values, and execution stack.', estimatedMinutes: 15 },
        { id: `${lang}-5-scope`, level: 5, levelTitle: 'Level 5: Functions & Scope', title: 'Variable scope & recursion basics', summary: 'Local vs global lifetime and self-calling basics.', estimatedMinutes: 18 },
      ],
    },
    {
      level: 6,
      title: isPython ? 'Lists & 2D Grids' : 'Arrays & Matrices',
      description: 'Traversal, searching, sorting, and 2D collections.',
      topics: [
        { id: `${lang}-6-1d`, level: 6, levelTitle: 'Level 6: Arrays & Collections', title: isPython ? 'Lists and traversal' : 'One-dimensional arrays', summary: 'Indexing, scanning, and finding min/max.', estimatedMinutes: 16 },
        { id: `${lang}-6-search`, level: 6, levelTitle: 'Level 6: Arrays & Collections', title: 'Searching & sorting', summary: 'Linear search, binary search, and basic sorts.', estimatedMinutes: 20 },
        { id: `${lang}-6-2d`, level: 6, levelTitle: 'Level 6: Arrays & Collections', title: '2D grids & matrix operations', summary: 'Row-column iteration and matrix transpose.', estimatedMinutes: 20 },
      ],
    },
    {
      level: 7,
      title: isC ? 'Structures & Pointers' : 'Object-Oriented Programming',
      description: isC ? 'Memory addresses, pointers, and user-defined structs.' : 'Classes, objects, encapsulation, and inheritance.',
      topics: [
        { id: `${lang}-7-core`, level: 7, levelTitle: isC ? 'Level 7: Structures & Pointers' : 'Level 7: OOP', title: isC ? 'Pointers & memory addresses' : 'Classes, objects & constructors', summary: isC ? 'Understanding addresses and dereferencing safely.' : 'Modeling state and behavior in clean blueprints.', estimatedMinutes: 20 },
        { id: `${lang}-7-design`, level: 7, levelTitle: isC ? 'Level 7: Structures & Pointers' : 'Level 7: OOP', title: isC ? 'Structs & dynamic memory' : 'Encapsulation & inheritance', summary: isC ? 'Grouping data with structs cleanly.' : 'Protecting data and reusing class contracts.', estimatedMinutes: 20 },
      ],
    },
    {
      level: 8,
      title: 'Strings, Errors & Data Structures',
      description: 'Text processing, resilient error handling, and core structures.',
      topics: [
        { id: `${lang}-8-strings`, level: 8, levelTitle: 'Level 8: Strings & Data Structures', title: 'Strings & character logic', summary: 'Reversing, palindromes, and frequency counting.', estimatedMinutes: 18 },
        { id: `${lang}-8-collections`, level: 8, levelTitle: 'Level 8: Strings & Data Structures', title: isCpp ? 'STL vector, map & set' : isPython ? 'Dictionaries, sets & exceptions' : 'Hash maps, sets & error handling', summary: 'Choosing fast lookups and handling edge errors.', estimatedMinutes: 22 },
      ],
    },
  ];
}

export function getCurriculumForLanguage(lang: Language): CurriculumLevel[] {
  return buildAdaptedCurriculum(lang);
}

export function getAllTopicsForLanguage(lang: Language): CurriculumTopic[] {
  return getCurriculumForLanguage(lang).flatMap((lvl) => lvl.topics);
}
