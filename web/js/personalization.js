/**
 * ============================================================================
 * PANKAJ STUDY - REUSABLE PERSONALIZATION ENGINE
 * ============================================================================
 * Independent student preference manager & UI component.
 * Shared across PDF Explainer, Notes Generator, and Question Paper Generator.
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'pankaj_study_personalization_v1';

  const OPTIONS = {
    languages: [
      {
        id: 'simple_english',
        label: 'Simple English',
        subtitle: 'Basic vocabulary and short sentences.',
        icon: 'message-circle',
        instruction:
          'Write in Simple English using basic, everyday vocabulary and short, clear sentences. Avoid unnecessary jargon; whenever a technical term from the PDF is required, immediately define it in plain words.'
      },
      {
        id: 'bookish_english',
        label: 'Bookish English',
        subtitle: 'Formal academic language and textbook terminology.',
        icon: 'book-marked',
        instruction:
          'Write in formal Bookish / Academic English using precise textbook terminology, scholarly phrasing, and well-structured academic prose suitable for university and board examinations.'
      },
      {
        id: 'hinglish_genz',
        label: 'Hinglish Gen Z',
        subtitle: 'Natural Hindi-English explanations, relatable examples and occasional slang.',
        icon: 'sparkles',
        instruction:
          'Write in natural Hinglish Gen Z style (conversational Roman Hindi + English blend, like a smart senior/friend explaining over chai). Use super relatable daily-life examples and light, natural Gen Z phrasing/slang where helpful—while keeping all core academic terms, formulas, and definitions 100% accurate.'
      }
    ],

    depths: [
      {
        id: 'simple',
        label: 'Simple',
        subtitle: 'Fundamental concepts and essential information.',
        icon: 'layers',
        instruction:
          'Depth: SIMPLE. Focus on fundamental concepts, essential definitions, core takeaways, and straightforward clarity. Keep explanations concise without overwhelming tangents.'
      },
      {
        id: 'medium',
        label: 'Medium',
        subtitle: 'Detailed explanations with examples and definitions.',
        icon: 'book-open',
        instruction:
          'Depth: MEDIUM. Provide well-rounded, detailed explanations for every concept, paired with clear definitions, worked examples, comparisons, and exam-relevant key points.'
      },
      {
        id: 'deep_dive',
        label: 'Deep Dive',
        subtitle: 'Comprehensive explanations, advanced concepts and deeper connections.',
        icon: 'microscope',
        instruction:
          'Depth: DEEP DIVE. Deliver an exhaustive, thorough breakdown covering underlying mechanisms, derivations/proofs where applicable, edge cases, cross-topic connections, and deeper conceptual insights.'
      }
    ],

    teacherBehaviours: [
      {
        id: 'friendly',
        label: 'Friendly Teacher',
        subtitle: 'Patient, supportive and encouraging.',
        icon: 'smile',
        instruction:
          'Teacher Persona: FRIENDLY TEACHER. Be warm, patient, supportive, and encouraging. Reassure the student through tricky parts and celebrate small wins without being cheesy.'
      },
      {
        id: 'strict',
        label: 'Strict Teacher',
        subtitle: 'Disciplined, structured and academically focused.',
        icon: 'shield-check',
        instruction:
          'Teacher Persona: STRICT TEACHER. Maintain a disciplined, structured, no-nonsense academic tone. Emphasize precision, exact definitions, exam marking schemes, and common pitfalls students must avoid.'
      },
      {
        id: 'funny',
        label: 'Funny Teacher',
        subtitle: 'Uses appropriate humour and relatable comparisons.',
        icon: 'laugh',
        instruction:
          'Teacher Persona: FUNNY TEACHER. Teach with appropriate, clever humour, witty analogies, and memorable relatable comparisons that make dry concepts stick—without sacrificing accuracy.'
      },
      {
        id: 'mentor',
        label: 'Personal Mentor',
        subtitle: 'Encourages critical thinking and identifies knowledge gaps.',
        icon: 'compass',
        instruction:
          'Teacher Persona: PERSONAL MENTOR. Act as a thoughtful one-on-one mentor. Probe underlying assumptions, highlight likely conceptual blind spots or prerequisite gaps, and ask reflective "why/how" prompts that spark critical thinking.'
      }
    ]
  };

  const DEFAULT_STATE = {
    studentName: '',
    language: 'simple_english',
    depth: 'medium',
    teacherBehaviour: 'friendly'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
        language: OPTIONS.languages.some((o) => o.id === parsed.language) ? parsed.language : DEFAULT_STATE.language,
        depth: OPTIONS.depths.some((o) => o.id === parsed.depth) ? parsed.depth : DEFAULT_STATE.depth,
        teacherBehaviour: OPTIONS.teacherBehaviours.some((o) => o.id === parsed.teacherBehaviour)
          ? parsed.teacherBehaviour
          : DEFAULT_STATE.teacherBehaviour
      };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  let state = loadState();
  const listeners = new Set();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function notify() {
    const snapshot = getState();
    listeners.forEach((fn) => {
      try {
        fn(snapshot);
      } catch (e) {
        console.error('Personalization listener error:', e);
      }
    });
  }

  function getState() {
    return { ...state };
  }

  function setState(partial) {
    state = { ...state, ...partial };
    saveState();
    notify();
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function findOption(groupKey, id) {
    return OPTIONS[groupKey].find((item) => item.id === id) || OPTIONS[groupKey][0];
  }

  /**
   * Builds structured personalization instructions to combine dynamically
   * with any tool's Master Prompt (PDF Explainer, Notes Generator, etc.).
   */
  function buildInstructions(customState) {
    const s = customState || state;
    const name = (s.studentName || '').trim();
    const lang = findOption('languages', s.language);
    const depth = findOption('depths', s.depth);
    const behaviour = findOption('teacherBehaviours', s.teacherBehaviour);

    const nameInstruction = name
      ? `Address the student naturally by their name ("${name}") at appropriate moments (e.g., opening greeting, encouragement, knowledge checks, and closing summary) without overusing it unnaturally.`
      : 'No student name was provided; address the learner directly and naturally as "you".';

    return [
      '=== PERSONALIZATION SETTINGS (APPLY THROUGHOUT YOUR RESPONSE) ===',
      `1. STUDENT NAME: ${nameInstruction}`,
      `2. LANGUAGE (${lang.label}): ${lang.instruction}`,
      `3. EXPLANATION DEPTH (${depth.label}): ${depth.instruction}`,
      `4. TEACHER BEHAVIOUR (${behaviour.label}): ${behaviour.instruction}`
    ].join('\n\n');
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;'
    }[ch]));
  }

  function renderOptionGroup(groupName, label, list, activeId) {
    const itemsHtml = list
      .map((opt) => {
        const selected = opt.id === activeId;
        return `
          <button
            type="button"
            class="pref-opt${selected ? ' is-selected' : ''}"
            data-pref-group="${groupName}"
            data-pref-id="${opt.id}"
            aria-pressed="${selected}"
          >
            <span class="pref-opt-top">
              <span class="pref-opt-ico"><i data-lucide="${opt.icon}"></i></span>
              <span class="pref-opt-title">${escapeHtml(opt.label)}</span>
              <span class="pref-opt-check" aria-hidden="true"><i data-lucide="check"></i></span>
            </span>
            <span class="pref-opt-sub">${escapeHtml(opt.subtitle)}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="pref-block">
        <div class="pref-label">${escapeHtml(label)}</div>
        <div class="pref-grid pref-grid-${list.length}" role="group" aria-label="${escapeHtml(label)}">
          ${itemsHtml}
        </div>
      </div>
    `;
  }

  const mountedContainers = new Set();

  function syncContainer(container, current) {
    if (!container || !document.contains(container)) {
      mountedContainers.delete(container);
      return;
    }

    const nameInput = container.querySelector('#ps-student-name, [data-ps-name]');
    if (nameInput && nameInput.value !== current.studentName) {
      nameInput.value = current.studentName;
    }

    ['language', 'depth', 'teacherBehaviour'].forEach((group) => {
      const activeId = current[group];
      container.querySelectorAll(`.pref-opt[data-pref-group="${group}"]`).forEach((el) => {
        const active = el.dataset.prefId === activeId;
        el.classList.toggle('is-selected', active);
        el.setAttribute('aria-pressed', String(active));
      });
    });
  }

  /**
   * Renders the reusable Personalization Settings panel into any DOM container.
   */
  function render(container) {
    if (!container) return;

    const current = getState();
    const inputId = container.id ? `${container.id}-student-name` : 'ps-student-name';

    container.innerHTML = `
      <div class="pref-engine clay">
        <div class="pref-head">
          <div>
            <span class="pref-badge"><i data-lucide="sliders-horizontal"></i>Personalization Engine</span>
            <h3>Customize How AI Teaches You</h3>
            <p class="pref-desc">Your preferences shape the language, depth, and teaching style—and stay saved across Study Prompts tools.</p>
          </div>
        </div>

        <div class="pref-block">
          <label class="pref-label" for="${escapeHtml(inputId)}">Student Name</label>
          <div class="pref-input-wrap">
            <i data-lucide="user"></i>
            <input
              id="${escapeHtml(inputId)}"
              data-ps-name="true"
              type="text"
              maxlength="60"
              placeholder="Enter your name (e.g., Aarav, Priya)..."
              value="${escapeHtml(current.studentName)}"
              autocomplete="name"
            >
          </div>
        </div>

        ${renderOptionGroup('language', 'Language Style', OPTIONS.languages, current.language)}
        ${renderOptionGroup('depth', 'Explanation Depth', OPTIONS.depths, current.depth)}
        ${renderOptionGroup('teacherBehaviour', 'Teacher Behaviour', OPTIONS.teacherBehaviours, current.teacherBehaviour)}
      </div>
    `;

    mountedContainers.add(container);

    const nameInput = container.querySelector('[data-ps-name]');
    if (nameInput) {
      nameInput.addEventListener('input', (e) => {
        setState({ studentName: e.target.value });
      });
    }

    if (!container.dataset.psBound) {
      container.dataset.psBound = '1';
      container.addEventListener('click', (e) => {
        const btn = e.target.closest('.pref-opt');
        if (!btn || !container.contains(btn)) return;

        const group = btn.dataset.prefGroup;
        const id = btn.dataset.prefId;
        if (!group || !id) return;

        setState({ [group]: id });
      });
    }

    if (global.lucide) {
      global.lucide.createIcons();
    }
  }

  subscribe((snapshot) => {
    mountedContainers.forEach((container) => syncContainer(container, snapshot));
  });

  function getSummary() {
    return {
      studentName: (state.studentName || '').trim(),
      language: findOption('languages', state.language),
      depth: findOption('depths', state.depth),
      teacherBehaviour: findOption('teacherBehaviours', state.teacherBehaviour)
    };
  }

  global.PersonalizationEngine = {
    OPTIONS,
    getState,
    setState,
    subscribe,
    buildInstructions,
    getSummary,
    render
  };
})(window);
