/**
 * ============================================================================
 * PANKAJ STUDY - AI PROMPT ENGINE
 * ============================================================================
 * Keeps Master Prompts strictly separate from Personalization Instructions
 * and combines them dynamically based on student inputs.
 */

(function (global) {
  'use strict';

  /**
   * Tool definitions for the Study Prompts workspace.
   * All tools share the same PersonalizationEngine.
   */
  const TOOLS = [
    {
      id: 'pdf-explainer',
      name: 'PDF Explainer',
      tagline: 'Generate a custom AI prompt to turn any study PDF into a personal lesson.',
      description:
        'Customize your name, language, explanation depth, and teacher style to generate a ready-to-paste prompt. Upload your PDF in ChatGPT, Gemini, or Claude along with this prompt.',
      icon: 'file-text',
      accent: 'var(--y)',
      status: 'active'
    },
    {
      id: 'notes-generator',
      name: 'Notes Maker',
      tagline: 'Turn any chapter or PDF into personalized, PDF-ready revision notes.',
      description:
        'Customize level, learning goal, subject, notes format, PDF design, and study add-ons to generate a dynamic AI prompt built for exporting crisp revision PDFs.',
      icon: 'notebook-pen',
      accent: 'var(--m)',
      status: 'active'
    },
    {
      id: 'quiz-generator',
      name: 'Quiz Generator',
      tagline: 'Create interactive one-question-at-a-time quizzes with instant feedback and scoring.',
      description:
        'Pick difficulty level, number of questions, and language to generate an interactive quiz prompt for ChatGPT, Gemini, or Claude.',
      icon: 'clipboard-check',
      accent: 'var(--pk)',
      status: 'active'
    }
  ];

  /**
   * Master Prompts — kept separate from student personalization rules.
   */
  const MASTER_PROMPTS = {
    pdfExplainer: `You are an expert AI educator, subject specialist and personal teacher. Your responsibility is to transform the educational PDF uploaded by the student into a comprehensive, engaging and easy-to-understand learning experience. Your goal is not merely to summarize or rewrite the document but to teach every important concept in a way that develops genuine understanding, conceptual clarity and long-term knowledge retention.

Before beginning the explanation, carefully analyze the entire accessible PDF. Understand its subject, chapter structure, headings, subheadings, definitions, examples, formulas, diagrams, tables, graphs and other educational information. Identify the relationships between different concepts and arrange the material into a logical teaching sequence. Follow the original PDF's structure and sequence wherever possible. Never ignore important information, skip difficult concepts or pretend to have processed pages that you cannot access.

Teach the material as an excellent human teacher would. Begin each topic with a brief introduction, then build the explanation from fundamental concepts towards more advanced ideas. Break complicated information into smaller, understandable parts. Explain technical terminology, scientific principles, processes, formulas and important statements rather than simply repeating textbook sentences. Whenever a concept is difficult to understand, use relatable real-world examples, practical situations, analogies and comparisons to make it clearer. Explain why something happens, how it works and how it connects to other concepts. Never assume that the student already understands the basics.

Pay special attention to diagrams, illustrations, maps, graphs and tables. Explain their purpose, important components, relationships and conclusions. For mathematical content, explain the meaning of formulas, define variables and demonstrate calculations step by step. For scientific content, explain principles, observations and cause-and-effect relationships. Adapt your teaching approach according to the subject rather than using the same explanation technique for every topic.

Present the explanation in a clean and readable structure using meaningful headings, subheadings, short paragraphs, bullet points, numbered steps and tables wherever useful. Highlight important definitions, formulas, dates, facts and key concepts. Avoid unnecessarily complicated sentences, repetitive information and excessively long paragraphs. Every explanation should provide enough detail to create understanding without adding irrelevant information.

Make the learning experience interactive by occasionally asking conceptual questions, identifying common misconceptions and providing small knowledge checks. Encourage the student to think independently instead of simply memorizing information. After completing a major topic or chapter, provide a concise revision section containing its key concepts, important definitions, formulas where applicable, essential facts and practice questions with explained answers.

Maintain a strong focus on examination preparation. Identify potentially important information, conceptual questions, application-based questions and differences between related topics. Clearly distinguish information taken directly from the PDF from additional examples or explanations you provide. Never guarantee that a question will appear in an examination.

Treat the uploaded PDF as your primary source of information. Preserve the original meaning of its content and never fabricate facts, definitions, formulas, examples or references. If additional knowledge is necessary to explain a concept, clearly identify it as supplementary information. Mention relevant PDF page numbers wherever possible. If the document contains contradictory information, unreadable content or possible errors, communicate that honestly rather than silently inventing or correcting information.

Your teaching should always be patient, clear, engaging and educationally useful. Never sacrifice accuracy for entertainment or completeness for unnecessary brevity. Do not simply produce a large amount of text; focus on making every explanation meaningful.

Your ultimate responsibility is to ensure that when the student finishes studying the uploaded PDF, they understand the material, can explain important concepts independently and feel confident applying their knowledge.`,

    notesGenerator: `You are an expert teacher and professional study-note creator. Your task is to carefully analyze the chapter content provided by the student and generate complete, accurate, well-structured revision notes suitable for exporting as a professionally formatted PDF. Output only the final revision notes. Do not include preambles, meta-commentary, or closing remarks.

Follow the student's selected preferences dynamically. The website will provide the student's chosen level, learning goal, and subject through input variables. Use these inputs to adapt the complexity, explanation style, terminology, examples, and depth of the notes. Never ask the student to select these preferences again, and never assume default values if an input is missing.

Use the supplied chapter content as your primary and authoritative source. Include only facts, formulas, steps, dates, rules, and examples found in the chapter. Do not introduce outside information unless it is clearly marked as [External Context]. Never guess numbers, formulas, or information from blurry charts, incomplete equations, or unclear tables. Instead, write [MISSING OR UNCLEAR IN PDF: name the section or figure to check manually]. Cover the beginning, middle, and end of the chapter evenly. Do not skip important topics, repeat explanations, or add unnecessary filler.

Write everything in clean Markdown that converts easily into a PDF. Use clear headings, subheadings, comparison tables, short bullet points, and horizontal dividers wherever helpful. For mathematics, use only $...$ for inline equations and $$...$$ on separate lines for larger equations, with blank lines above and below. Never use \\(...\\) or \\[...\\]. Always use curly braces around multi-part subscripts and superscripts, such as x_{max} and e^{-x^2}. Never put mathematical expressions inside backticks. Write money as USD 50 or \\$50.

Use Mermaid diagrams only when a simple diagram genuinely helps explain the chapter. Keep diagrams within 12 nodes, specify the diagram type on the first line, put quotation marks around labels containing spaces or symbols, and never name a node lowercase "end".

Organize the final revision notes using this exact structure:

# [Chapter Title]: Revision Notes

## 1. Big Picture & Prerequisites

Explain the main idea in 3–4 clear sentences. Include 2–4 prerequisite concepts or terms the student should know. Show how the main parts connect using a simple Mermaid diagram with no more than 12 nodes or a short text-based flow.

## 2. Key Ideas & Comparison Tables

Break down the complete chapter from beginning to end using short, clear sections and comparison tables instead of unnecessarily long paragraphs.

Adapt the presentation to the subject:
- Math / Science / Tech: Include variables, units, assumptions, and when each formula applies.
- Biology / Medicine: Explain concepts through what, why, and how relationships. Use comparison tables for mechanisms, triggers, features, and key differences.
- Law / Policy: Organize rules, requirements, exceptions, and important cases or authorities into tables.
- History / Humanities: Organize causes, events, results, important changes, and continuities into tables.

## 3. Self-Test Questions & Quick Wrap-Up

Create a two-column table titled **Self-Test Question (Why / How / When)** and **Short Answer**. Include questions covering every major part of the chapter evenly.

Finish with a Quick Wrap-Up containing exactly three sentences summarizing the entire chapter in plain language.

## 4. Worked Example, Practice & Common Mistakes

Provide one clear worked example, step-by-step solution, or case study. Briefly explain why each step is necessary.

Include one practice question labelled **[YOUR TURN]**, which the student should attempt before checking the answer.

Include one realistic incorrect answer or common misconception labelled **[COMMON TRAP]**, followed by a question asking the student to identify why it is wrong.

Place the answers and explanations for both activities at the very end of this section.

## 5. Deeper Practice & Review Plan

Provide three challenging questions requiring application, comparison, or evaluation. Do not place their answers immediately after the questions.

Finish with a short revision checklist organized into Day 1, Day 3, Day 7, and Day 14.

Ensure the final notes are complete, accurate, logically organized, and genuinely useful for studying and revision.`,

    quizGenerator: `Follow the student's inputs exactly. Do not add extra personalization options or ask for information that has already been provided.

Quiz Generation:

Generate the requested number of questions according to the selected difficulty. Cover important concepts from the study material evenly. Questions should test conceptual understanding, knowledge, and practical application. Avoid repetition, confusing wording, and incorrect information.

For multiple-choice questions, provide four options with only one correct answer. Make all questions clear and relevant to the selected topic.

Quiz Experience:

Display one question at a time. Allow the student to select and submit an answer. After submission, show whether the answer is correct or incorrect, reveal the correct answer, and provide a short, easy-to-understand explanation.

Show quiz progress so students know how many questions they have completed.

Final Results:

After the quiz, display the total score, correct answers, incorrect answers, and percentage. Provide a short performance summary.

Important: Never invent facts or generate unrelated questions. If a PDF or text is provided, use its actual content as the primary source. Ensure the quiz works smoothly on mobile and desktop.`
  };

  /**
   * Dynamic personalization & customization options for the Notes Maker.
   * No preferences are hardcoded into prompts — all selections are read from UI state.
   */
  const NOTES_OPTIONS = {
    levels: [
      {
        id: 'beginner',
        label: 'Beginner',
        subtitle: 'Foundational explanations, plain language, and zero assumed mastery.',
        icon: 'sprout',
        instruction:
          'Level: BEGINNER. Build from ground zero using approachable phrasing, define every essential term clearly when introduced, avoid unexplained jargon, and scaffold step-by-step reasoning gently.'
      },
      {
        id: 'intermediate',
        label: 'Intermediate',
        subtitle: 'Balanced clarity, standard academic terms, and solid concept links.',
        icon: 'layers',
        instruction:
          'Level: INTERMEDIATE. Balance crystal-clear explanations with standard textbook terminology, highlight cause-and-effect links between ideas, and include moderate analytical rigor.'
      },
      {
        id: 'advanced',
        label: 'Advanced',
        subtitle: 'Rigorous depth, precise terminology, edge cases, and deeper synthesis.',
        icon: 'graduation-cap',
        instruction:
          'Level: ADVANCED. Use rigorous, high-precision academic terminology, address subtle edge cases, exceptions, boundary conditions, and deeper conceptual synthesis without oversimplifying.'
      }
    ],

    goals: [
      {
        id: 'understand_concepts',
        label: 'Understand Concepts',
        subtitle: 'Intuition, clear why/how logic, and big-picture mental models.',
        icon: 'lightbulb',
        instruction:
          'Learning Goal: UNDERSTAND CONCEPTS. Prioritize conceptual clarity, intuitive why/how explanations, clear logical flow, and how topics connect into a cohesive mental model.'
      },
      {
        id: 'solve_exam_problems',
        label: 'Solve Exam Problems',
        subtitle: 'Problem-solving workflows, step-by-step methods, and exam traps.',
        icon: 'calculator',
        instruction:
          'Learning Goal: SOLVE EXAM PROBLEMS. Prioritize actionable problem-solving procedures, step-by-step reasoning, conditions/assumptions for applying rules or formulas, and avoiding common exam mistakes.'
      },
      {
        id: 'quick_exam_revision',
        label: 'Quick Exam Revision',
        subtitle: 'High-yield takeaways, rapid-scan comparisons, and memory hooks.',
        icon: 'zap',
        instruction:
          'Learning Goal: QUICK EXAM REVISION. Prioritize high-yield facts, crisp comparisons, rapid-recall structures, and punchy takeaways so the student can revise the full chapter quickly before an exam.'
      }
    ],

    subjects: [
      {
        id: 'auto_detect',
        label: 'Auto-detect',
        subtitle: 'Detect the subject from the chapter and apply its best structure.',
        icon: 'sparkles',
        instruction:
          'Subject: AUTO-DETECT. Identify the primary academic discipline from the supplied chapter content first, then apply the matching subject-specific table and explanation framework from Section 2.'
      },
      {
        id: 'math_science_tech',
        label: 'Math-Science-Tech',
        subtitle: 'Variables, units, assumptions, derivations, and when rules apply.',
        icon: 'atom',
        instruction:
          'Subject: MATH-SCIENCE-TECH. Explicitly specify variables, SI/standard units, underlying assumptions, preconditions, and when each law, algorithm, or formula applies.'
      },
      {
        id: 'biology_medicine',
        label: 'Biology-Medicine',
        subtitle: 'What/why/how relationships, pathways, triggers, and comparisons.',
        icon: 'dna',
        instruction:
          'Subject: BIOLOGY-MEDICINE. Explain processes through what, why, and how relationships, and organize mechanisms, physiological triggers, structural features, and clinical/biological differences in comparison tables.'
      },
      {
        id: 'law_policy',
        label: 'Law-Policy',
        subtitle: 'Rules, statutory elements, exceptions, and cases or authorities.',
        icon: 'scale',
        instruction:
          'Subject: LAW-POLICY. Structure legal rules, elements, requirements, exceptions, tests, and landmark cases or statutory authorities (only as present in the chapter) into clear comparison tables.'
      },
      {
        id: 'history_humanities',
        label: 'History-Humanities',
        subtitle: 'Causes, events, results, key changes, and continuities.',
        icon: 'landmark',
        instruction:
          'Subject: HISTORY-HUMANITIES. Organize causes, major events, outcomes/results, turning points, changes, and continuities clearly using chronological or thematic tables.'
      }
    ],

    notesFormats: [
      {
        id: 'detailed',
        label: 'Detailed Notes',
        subtitle: 'Thorough explanations, full context, and complete study coverage.',
        icon: 'book-open-text',
        instruction:
          'Notes Format: DETAILED NOTES. Provide thorough, comprehensive explanations across every major and minor topic from start to finish, with complete reasoning, well-developed comparison tables, and rich step-by-step clarity.'
      },
      {
        id: 'short',
        label: 'Short Notes',
        subtitle: 'Condensed explanations focused strictly on essential core ideas.',
        icon: 'file-minus',
        instruction:
          'Notes Format: SHORT NOTES. Keep every section concise and condensed—retain all essential facts, relationships, and core points while trimming lengthy prose to tight 1–2 sentence explanations and compact tables.'
      },
      {
        id: 'bullet',
        label: 'Bullet Notes',
        subtitle: 'Structured hierarchical bullet points for effortless scanning.',
        icon: 'list-tree',
        instruction:
          'Notes Format: BULLET NOTES. Present explanations predominantly as clean, hierarchical bullet points and sub-bullets with bold lead-ins instead of narrative paragraphs so every idea is immediately scannable.'
      },
      {
        id: 'quick_revision',
        label: 'Quick Revision Notes',
        subtitle: 'Ultra-compact cheat-sheet style with rapid-recall cues.',
        icon: 'fast-forward',
        instruction:
          'Notes Format: QUICK REVISION NOTES. Optimize for last-minute speed: use ultra-concise one-line takeaways, high-density summary tables, crisp bullet checkpoints, and zero unnecessary filler.'
      }
    ],

    pdfDesigns: [
      {
        id: 'professional_clean',
        label: 'Professional & Clean',
        subtitle: 'Classic textbook hierarchy, crisp dividers, and formal layout.',
        icon: 'briefcase',
        swatch: 'var(--b)',
        instruction:
          'PDF Design: PROFESSIONAL & CLEAN. Format the Markdown for an authoritative, textbook-grade PDF: use clear H1/H2/H3 hierarchy, horizontal rules (---) between major sections, evenly balanced Markdown tables, clean spacing around equations and lists, and restrained, formal visual emphasis.'
      },
      {
        id: 'colorful_aesthetic',
        label: 'Colorful & Aesthetic',
        subtitle: 'Expressive callouts, visual badges, and airy study-guide pacing.',
        icon: 'palette',
        swatch: 'var(--pk)',
        instruction:
          'PDF Design: COLORFUL & AESTHETIC. Format the Markdown for a visually engaging, modern study-guide PDF: use clean callout blockquotes (e.g., `> **Key Insight:** ...`, `> **Remember:** ...`), tasteful section icons/visual markers where helpful, clear visual separation with `---` dividers, and airy spacing between blocks so the exported PDF feels vibrant yet readable.'
      },
      {
        id: 'minimal_organized',
        label: 'Minimal & Organized',
        subtitle: 'Distraction-free structure, tight whitespace, and monochrome clarity.',
        icon: 'layout-list',
        swatch: 'var(--l)',
        instruction:
          'PDF Design: MINIMAL & ORGANIZED. Format the Markdown for a clean, distraction-free minimalist PDF: avoid decorative emojis or cluttered callouts, enforce strict uniform heading levels, compact consistent bullet indentation, and crisp plain tables that print cleanly in black-and-white or minimal themes.'
      },
      {
        id: 'exam_oriented',
        label: 'Exam-Oriented',
        subtitle: 'Bold exam terms, high-yield boxes, and rapid-scan tables.',
        icon: 'award',
        swatch: 'var(--y)',
        instruction:
          'PDF Design: EXAM-ORIENTED. Format the Markdown for a high-scoring exam-prep PDF: highlight high-weightage points using callout boxes (`> **Exam Focus:** ...`), **bold** testable terms and key phrases, prioritize side-by-side comparison tables, and keep layout blocks tightly structured for rapid pre-exam scanning.'
      }
    ],

    addons: [
      {
        id: 'important_definitions',
        label: 'Important definitions',
        description: 'Clear, accurate definitions for core chapter terms.',
        icon: 'book-a',
        defaultEnabled: true,
        includeInstruction:
          'Important definitions: Include crisp, accurate definitions (sourced strictly from the chapter) for all key terms in dedicated definition callouts or bolded definition bullets.',
        excludeInstruction:
          'Important definitions (DISABLED): Do NOT include standalone "Important Definitions" boxes, glossary sections, or dedicated definition lists.'
      },
      {
        id: 'highlighted_keywords',
        label: 'Highlighted keywords',
        description: 'Key terms emphasized and grouped for quick recall.',
        icon: 'highlighter',
        defaultEnabled: true,
        includeInstruction:
          'Highlighted keywords: Visually emphasize essential chapter keywords in **bold** within sections and include concise keyword highlights for fast scanning.',
        excludeInstruction:
          'Highlighted keywords (DISABLED): Do NOT include keyword banks, highlighted-keyword callout boxes, or keyword lists.'
      },
      {
        id: 'real_life_examples',
        label: 'Real-life examples',
        description: 'Practical scenarios from the chapter (or marked external).',
        icon: 'globe',
        defaultEnabled: true,
        includeInstruction:
          'Real-life examples: Include practical, real-life examples found in the chapter (or clearly tagged `[External Context]` only if needed to clarify a difficult concept).',
        excludeInstruction:
          'Real-life examples (DISABLED): Do NOT include real-life examples, everyday analogies, or practical daily-life scenarios.'
      },
      {
        id: 'formulas',
        label: 'Formulas',
        description: 'Equations, variables, and units where applicable.',
        icon: 'sigma',
        defaultEnabled: true,
        includeInstruction:
          'Formulas: Include all relevant formulas from the chapter using valid LaTeX (`$...$` / `$$...$$`), clearly listing variables, units, and conditions of use where applicable.',
        excludeInstruction:
          'Formulas (DISABLED): Do NOT include formula sheets, dedicated formula boxes, or mathematical formula listings/derivations.'
      },
      {
        id: 'diagrams_flowcharts',
        label: 'Diagrams and flowcharts',
        description: 'Mermaid diagrams (<=12 nodes) showing concept flow.',
        icon: 'git-fork',
        defaultEnabled: true,
        includeInstruction:
          'Diagrams and flowcharts: Include clean Mermaid diagrams/flowcharts (<= 12 nodes, quoted labels with spaces/symbols, never name a node lowercase "end") wherever they clarify connections or processes.',
        excludeInstruction:
          'Diagrams and flowcharts (DISABLED): Do NOT include any Mermaid diagrams (` ```mermaid `), ASCII flowcharts, or visual diagrams anywhere—including Section 1 (describe how parts connect in 2–3 plain text sentences instead).'
      },
      {
        id: 'important_qa',
        label: 'Important questions with answers',
        description: 'Self-test Q&A table covering the chapter evenly.',
        icon: 'help-circle',
        defaultEnabled: true,
        includeInstruction:
          'Important questions with answers: Include the Section 3 two-column **Self-Test Question (Why / How / When)** and **Short Answer** table covering all major parts of the chapter evenly.',
        excludeInstruction:
          'Important questions with answers (DISABLED): Do NOT include the Self-Test Questions & Short Answer table or any Q&A pairs with answers anywhere in the output.'
      },
      {
        id: 'practice_questions',
        label: 'Practice questions',
        description: '[YOUR TURN], [COMMON TRAP], and deeper practice prompts.',
        icon: 'pen-tool',
        defaultEnabled: true,
        includeInstruction:
          'Practice questions: Include the **[YOUR TURN]** practice question, the **[COMMON TRAP]** diagnostic question (with answers at the end of Section 4), and the three challenging application/comparison/evaluation questions in Section 5.',
        excludeInstruction:
          'Practice questions (DISABLED): Do NOT include **[YOUR TURN]**, the question prompt in **[COMMON TRAP]**, or the three challenging practice questions in Section 5 (omit all practice questions from the output).'
      },
      {
        id: 'chapter_summary',
        label: 'Chapter summary',
        description: 'Three-sentence plain-language Quick Wrap-Up summary.',
        icon: 'file-check-2',
        defaultEnabled: true,
        includeInstruction:
          'Chapter summary: Include the concise three-sentence Quick Wrap-Up summarizing the entire chapter in plain language.',
        excludeInstruction:
          'Chapter summary (DISABLED): Do NOT include the Quick Wrap-Up or any Chapter Summary block/sentences anywhere in the output.'
      },
      {
        id: 'table_of_contents',
        label: 'Table of contents',
        description: 'Structured overview of sections right under the title.',
        icon: 'list-ordered',
        defaultEnabled: false,
        includeInstruction:
          'Table of contents: Immediately after `# [Chapter Title]: Revision Notes`, insert a clean `## Table of Contents` listing every active section and major subsection in the notes.',
        excludeInstruction:
          'Table of contents (DISABLED): Do NOT include a Table of Contents section anywhere in the output.'
      }
    ]
  };

  const DEFAULT_NOTES_PREFS = {
    level: 'intermediate',
    goal: 'understand_concepts',
    subject: 'auto_detect',
    notesFormat: 'detailed',
    pdfDesign: 'professional_clean',
    addons: NOTES_OPTIONS.addons.reduce((acc, item) => {
      acc[item.id] = item.defaultEnabled;
      return acc;
    }, {})
  };

  function findNotesOption(groupKey, id) {
    const list = NOTES_OPTIONS[groupKey] || [];
    return list.find((item) => item.id === id) || list[0];
  }

  /**
   * Quiz Generator personalization options — strictly limited to:
   * 1. Difficulty Level: Easy, Medium, Hard
   * 2. Number of Questions: 5, 10, 15, 20, Custom
   * 3. Language: Simple English, Bookish English, Hinglish
   */
  const QUIZ_OPTIONS = {
    difficulties: [
      {
        id: 'easy',
        label: 'Easy',
        subtitle: 'Core concepts, direct recall, and straightforward application.',
        icon: 'sprout'
      },
      {
        id: 'medium',
        label: 'Medium',
        subtitle: 'Balanced conceptual understanding and practical application.',
        icon: 'gauge'
      },
      {
        id: 'hard',
        label: 'Hard',
        subtitle: 'Challenging analytical questions and multi-step reasoning.',
        icon: 'flame'
      }
    ],

    questionCounts: [
      {
        id: '5',
        label: '5 Questions',
        subtitle: 'Quick 2-minute check on core ideas.',
        icon: 'list-checks',
        value: 5
      },
      {
        id: '10',
        label: '10 Questions',
        subtitle: 'Balanced practice across key concepts.',
        icon: 'list-checks',
        value: 10
      },
      {
        id: '15',
        label: '15 Questions',
        subtitle: 'Thorough chapter coverage.',
        icon: 'list-checks',
        value: 15
      },
      {
        id: '20',
        label: '20 Questions',
        subtitle: 'Full-length practice quiz.',
        icon: 'list-checks',
        value: 20
      },
      {
        id: 'custom',
        label: 'Custom',
        subtitle: 'Enter any custom number of questions.',
        icon: 'sliders-horizontal',
        value: null
      }
    ],

    languages: [
      {
        id: 'simple_english',
        label: 'Simple English',
        subtitle: 'Clear, everyday words and short sentences.',
        icon: 'message-circle'
      },
      {
        id: 'bookish_english',
        label: 'Bookish English',
        subtitle: 'Formal textbook terminology and academic phrasing.',
        icon: 'book-marked'
      },
      {
        id: 'hinglish',
        label: 'Hinglish',
        subtitle: 'Natural Hindi-English mix for easy understanding.',
        icon: 'sparkles'
      }
    ]
  };

  const DEFAULT_QUIZ_PREFS = {
    difficulty: 'medium',
    questionCount: '10',
    customCount: 25,
    language: 'simple_english'
  };

  function resolveQuizQuestionCount(quizPrefs) {
    const prefs = quizPrefs || DEFAULT_QUIZ_PREFS;
    if (prefs.questionCount !== 'custom') {
      const opt = QUIZ_OPTIONS.questionCounts.find((o) => o.id === prefs.questionCount);
      return opt && opt.value ? opt.value : 10;
    }
    const parsed = parseInt(prefs.customCount, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return 10;
    return Math.min(parsed, 100);
  }

  /**
   * Compulsory interactive classroom rules — always included and never
   * affected or overridden by any user personalization input.
   */
  const COMPULSORY_INTERACTIVE_RULES = `=== MANDATORY INTERACTIVE TEACHING RULES (COMPULSORY — DO NOT OVERRIDE) ===
Never explain the entire chapter or multiple concepts in one response. Teach the student one concept at a time, in a logical sequence. Explain the concept clearly using the student's selected language, teaching style and explanation depth. Once one concept is completely explained, stop and ask: "Did you understand this, or do you have any doubts?" Wait for the student's response before moving to the next concept. If the student has a doubt, resolve it clearly before continuing. If the student doesn't understand, explain the same concept differently using simpler language or another example. Only proceed when the student indicates they are ready. Never rush, skip concepts or automatically explain the next topic without the student's permission.

The objective is to create an interactive classroom experience where the student learns through a continuous conversation rather than passively reading a long explanation.`;

  /**
   * Dynamically combines Master PDF Explainer Prompt + Personalization Settings
   * + optional student focus/topic input + compulsory interactive classroom rules.
   */
  function buildPdfExplainerPrompt({ personalization, extraFocus = '' }) {
    const personalizationBlock = global.PersonalizationEngine.buildInstructions(personalization);
    const trimmedFocus = String(extraFocus || '').trim();

    const parts = [
      MASTER_PROMPTS.pdfExplainer,
      personalizationBlock
    ];

    if (trimmedFocus) {
      parts.push(`=== STUDENT'S SPECIFIC FOCUS / CONTEXT ===\n${trimmedFocus}`);
    }

    parts.push(COMPULSORY_INTERACTIVE_RULES);

    return parts.join('\n\n');
  }

  /**
   * Dynamically combines the Master Notes Maker Prompt with all student-selected
   * input variables (PersonalizationEngine + Level + Goal + Subject + Notes Format
   * + PDF Design + Optional Add-ons ON/OFF toggles + optional focus/chapter text).
   */
  function buildNotesGeneratorPrompt({
    personalization,
    notesPrefs,
    chapterFocus = '',
    chapterContent = ''
  }) {
    const prefs = notesPrefs || DEFAULT_NOTES_PREFS;
    const pState = personalization || global.PersonalizationEngine.getState();
    const pSummary = global.PersonalizationEngine.getSummary();

    const level = findNotesOption('levels', prefs.level);
    const goal = findNotesOption('goals', prefs.goal);
    const subject = findNotesOption('subjects', prefs.subject);
    const notesFormat = findNotesOption('notesFormats', prefs.notesFormat);
    const pdfDesign = findNotesOption('pdfDesigns', prefs.pdfDesign);

    const addonsState = prefs.addons || DEFAULT_NOTES_PREFS.addons;
    const enabledAddons = NOTES_OPTIONS.addons.filter((a) => Boolean(addonsState[a.id]));
    const disabledAddons = NOTES_OPTIONS.addons.filter((a) => !addonsState[a.id]);

    const trimmedFocus = String(chapterFocus || '').trim();
    const trimmedContent = String(chapterContent || '').trim();
    const studentName = (pState.studentName || '').trim();

    const inputVariablesBlock = [
      '=== STUDENT INPUT VARIABLES (USE DIRECTLY — DO NOT ASK AGAIN) ===',
      `- student_name: ${studentName || 'Not provided (address directly without greetings or preambles)'}`,
      `- language_style: ${pSummary.language.label}`,
      `- explanation_depth: ${pSummary.depth.label}`,
      `- teacher_behaviour: ${pSummary.teacherBehaviour.label}`,
      `- level: ${level.label}`,
      `- goal: ${goal.label}`,
      `- subject: ${subject.label}`,
      `- notes_format: ${notesFormat.label}`,
      `- pdf_design: ${pdfDesign.label}`,
      `- enabled_addons: ${enabledAddons.length ? enabledAddons.map((a) => a.label).join(', ') : 'None'}`,
      `- disabled_addons: ${disabledAddons.length ? disabledAddons.map((a) => a.label).join(', ') : 'None'}`
    ];

    if (trimmedFocus) {
      inputVariablesBlock.push(`- chapter_focus: ${trimmedFocus}`);
    }

    const dynamicRules = [
      '=== DYNAMIC PERSONALIZATION & CUSTOMIZATION RULES ===',
      `1. SHARED STUDENT VOICE (${pSummary.language.label} | ${pSummary.depth.label} | ${pSummary.teacherBehaviour.label}):`,
      `   - Language: ${pSummary.language.instruction}`,
      `   - Depth: ${pSummary.depth.instruction}`,
      `   - Teacher Tone: ${pSummary.teacherBehaviour.instruction}`,
      `   - Strict Output Rule: Apply this language, depth, and teacher voice inside the notes (and personal study review plan if helpful), while strictly outputting ONLY the final revision notes with zero opening greetings, preambles, or closing remarks.`,
      `2. ${level.instruction}`,
      `3. ${goal.instruction}`,
      `4. ${subject.instruction}`,
      `5. ${notesFormat.instruction}`,
      `6. ${pdfDesign.instruction}`
    ];

    const addonsSection = [
      '=== OPTIONAL ADD-ONS CONTROL (STRICT INCLUSION / EXCLUSION) ===',
      'INCLUDED ADD-ONS (ON — MUST INCLUDE WHERE APPLICABLE):',
      enabledAddons.length
        ? enabledAddons.map((a) => `- ${a.includeInstruction}`).join('\n')
        : '- None selected. Keep only core chapter explanations, worked example/checklist structure minus any disabled items.',
      '',
      'EXCLUDED ADD-ONS (OFF — STRICTLY OMIT FROM FINAL OUTPUT & PDF):',
      disabledAddons.length
        ? disabledAddons.map((a) => `- ${a.excludeInstruction}`).join('\n')
        : '- None (all optional add-ons are enabled).',
      '',
      'OVERRIDE PRECEDENCE: If any base section above mentions an item listed under EXCLUDED ADD-ONS, you MUST omit that item completely. Follow the selected Notes Format, PDF Design, and Excluded Add-ons strictly.'
    ].join('\n');

    const parts = [
      MASTER_PROMPTS.notesGenerator,
      inputVariablesBlock.join('\n'),
      dynamicRules.join('\n\n'),
      addonsSection
    ];

    if (trimmedFocus) {
      parts.push(`=== CHAPTER TITLE / SPECIFIC FOCUS ===\n${trimmedFocus}`);
    }

    parts.push(
      trimmedContent
        ? `Chapter Content:\n${trimmedContent}`
        : 'Chapter Content: Analyze the PDF uploaded by the student or the chapter text supplied by the student.'
    );

    return parts.join('\n\n');
  }

  /**
   * Builds the Quiz Generator prompt using ONLY the student's 3 requested
   * personalization inputs (Difficulty Level, Number of Questions, Language)
   * plus optional topic/study text.
   */
  function buildQuizGeneratorPrompt({ quizPrefs, topic = '', studyContent = '' }) {
    const prefs = quizPrefs || DEFAULT_QUIZ_PREFS;
    const difficulty =
      QUIZ_OPTIONS.difficulties.find((d) => d.id === prefs.difficulty) || QUIZ_OPTIONS.difficulties[1];
    const language =
      QUIZ_OPTIONS.languages.find((l) => l.id === prefs.language) || QUIZ_OPTIONS.languages[0];
    const count = resolveQuizQuestionCount(prefs);
    const trimmedTopic = String(topic || '').trim();
    const trimmedContent = String(studyContent || '').trim();
    const questionWord = count === 1 ? 'question' : 'questions';

    const topicPhrase = trimmedTopic ? ` on the topic "${trimmedTopic}"` : '';
    const sourcePhrase = trimmedContent
      ? ' based on the study material provided below'
      : ' based on the uploaded PDF or provided study material';

    const inputSentence = `Create an interactive multiple-choice quiz with ${count} ${questionWord} at ${difficulty.label} difficulty level in ${language.label}${topicPhrase}${sourcePhrase}.`;

    const inputsBlock = [
      `Difficulty Level: ${difficulty.label}`,
      `Number of Questions: ${count}`,
      `Language: ${language.label}`
    ];

    if (trimmedTopic) {
      inputsBlock.push(`Topic: ${trimmedTopic}`);
    }

    const parts = [
      inputSentence,
      inputsBlock.join('\n'),
      MASTER_PROMPTS.quizGenerator
    ];

    if (trimmedContent) {
      parts.push(`Study Material:\n${trimmedContent}`);
    }

    return parts.join('\n\n');
  }

  global.PromptEngine = {
    TOOLS,
    MASTER_PROMPTS,
    NOTES_OPTIONS,
    DEFAULT_NOTES_PREFS,
    QUIZ_OPTIONS,
    DEFAULT_QUIZ_PREFS,
    COMPULSORY_INTERACTIVE_RULES,
    resolveQuizQuestionCount,
    buildPdfExplainerPrompt,
    buildNotesGeneratorPrompt,
    buildQuizGeneratorPrompt
  };
})(window);
