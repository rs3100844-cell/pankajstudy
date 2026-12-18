/**
 * ============================================================================
 * PANKAJ STUDY - STUDY PROMPTS PAGE CONTROLLER
 * ============================================================================
 * Pure frontend prompt generator workspace:
 *  - Three selectable tool cards (PDF Explainer + 2 Coming Soon tools)
 *  - Reusable PersonalizationEngine integration
 *  - Dynamic Master Prompt + Personalization Prompt Builder
 *  - Copy, Download (.txt), and live preference sync
 */

(function (global) {
  'use strict';

  const NOTES_STORAGE_KEY = 'pankaj_study_notes_prefs_v1';
  const QUIZ_STORAGE_KEY = 'pankaj_study_quiz_prefs_v1';

  let initialized = false;
  let activeToolId = 'pdf-explainer';
  let generatedPromptText = '';
  let hasGenerated = false;
  let generatedNotesPromptText = '';
  let nmHasGenerated = false;
  let generatedQuizPromptText = '';
  let qgHasGenerated = false;

  function $(sel, root = document) {
    return root.querySelector(sel);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;'
    }[c]));
  }

  function cloneDefaultNotesPrefs() {
    const def = global.PromptEngine.DEFAULT_NOTES_PREFS;
    return {
      level: def.level,
      goal: def.goal,
      subject: def.subject,
      notesFormat: def.notesFormat,
      pdfDesign: def.pdfDesign,
      addons: { ...def.addons }
    };
  }

  function loadNotesPrefs() {
    const opts = global.PromptEngine.NOTES_OPTIONS;
    const def = cloneDefaultNotesPrefs();
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);

      const addons = { ...def.addons };
      if (parsed.addons && typeof parsed.addons === 'object') {
        opts.addons.forEach((item) => {
          if (typeof parsed.addons[item.id] === 'boolean') {
            addons[item.id] = parsed.addons[item.id];
          }
        });
      }

      return {
        level: opts.levels.some((o) => o.id === parsed.level) ? parsed.level : def.level,
        goal: opts.goals.some((o) => o.id === parsed.goal) ? parsed.goal : def.goal,
        subject: opts.subjects.some((o) => o.id === parsed.subject) ? parsed.subject : def.subject,
        notesFormat: opts.notesFormats.some((o) => o.id === parsed.notesFormat) ? parsed.notesFormat : def.notesFormat,
        pdfDesign: opts.pdfDesigns.some((o) => o.id === parsed.pdfDesign) ? parsed.pdfDesign : def.pdfDesign,
        addons
      };
    } catch {
      return def;
    }
  }

  let notesPrefs = loadNotesPrefs();

  function saveNotesPrefs() {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesPrefs));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function cloneDefaultQuizPrefs() {
    return { ...global.PromptEngine.DEFAULT_QUIZ_PREFS };
  }

  function loadQuizPrefs() {
    const opts = global.PromptEngine.QUIZ_OPTIONS;
    const def = cloneDefaultQuizPrefs();
    try {
      const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const customNum = parseInt(parsed.customCount, 10);
      return {
        difficulty: opts.difficulties.some((o) => o.id === parsed.difficulty) ? parsed.difficulty : def.difficulty,
        questionCount: opts.questionCounts.some((o) => o.id === parsed.questionCount)
          ? parsed.questionCount
          : def.questionCount,
        customCount: Number.isFinite(customNum) && customNum >= 1 && customNum <= 100 ? customNum : def.customCount,
        language: opts.languages.some((o) => o.id === parsed.language) ? parsed.language : def.language
      };
    } catch {
      return def;
    }
  }

  let quizPrefs = loadQuizPrefs();

  function saveQuizPrefs() {
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizPrefs));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function notifyToast(msg) {
    if (typeof global.showToast === 'function') {
      global.showToast(msg);
      return;
    }
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(notifyToast.timer);
    notifyToast.timer = setTimeout(() => t.classList.remove('show'), 2000);
  }

  function renderToolCards(root) {
    const cardsContainer = $('#sp-tool-cards', root);
    if (!cardsContainer) return;

    cardsContainer.innerHTML = global.PromptEngine.TOOLS.map((tool) => {
      const isSelected = tool.id === activeToolId;
      const isComingSoon = tool.status === 'coming_soon';
      return `
        <button
          type="button"
          class="sp-tool-card clay${isSelected ? ' is-active' : ''}${isComingSoon ? ' is-soon' : ''}"
          data-tool-id="${tool.id}"
          aria-pressed="${isSelected}"
          style="--tool-accent: ${tool.accent}"
        >
          <div class="sp-tool-top">
            <span class="sp-tool-ico"><i data-lucide="${tool.icon}"></i></span>
            <span class="sp-tool-badge ${isComingSoon ? 'soon' : 'live'}">
              ${isComingSoon ? 'Coming Soon' : 'Ready to Use'}
            </span>
          </div>
          <h3>${escapeHtml(tool.name)}</h3>
          <p>${escapeHtml(tool.tagline)}</p>
        </button>
      `;
    }).join('');
  }

  function renderComingSoonSummary(root, toolId) {
    const tool = global.PromptEngine.TOOLS.find((t) => t.id === toolId);
    const panel = $(`.sp-tool-panel[data-panel="${toolId}"]`, root);
    if (!tool || !panel) return;

    const summary = global.PersonalizationEngine.getSummary();
    const nameLabel = summary.studentName || 'Not set yet';

    panel.innerHTML = `
      <div class="sp-soon-card clay">
        <div class="sp-soon-icon" style="background:${tool.accent}">
          <i data-lucide="${tool.icon}"></i>
        </div>
        <span class="sp-tool-badge soon">Coming Soon</span>
        <h2>${escapeHtml(tool.name)}</h2>
        <p class="sp-soon-desc">${escapeHtml(tool.description)}</p>
        <div class="sp-soon-prefs">
          <strong>Shared Personalization Profile Ready:</strong>
          <div class="sp-pref-pills">
            <span><i data-lucide="user"></i>${escapeHtml(nameLabel)}</span>
            <span><i data-lucide="message-circle"></i>${escapeHtml(summary.language.label)}</span>
            <span><i data-lucide="layers"></i>${escapeHtml(summary.depth.label)}</span>
            <span><i data-lucide="smile"></i>${escapeHtml(summary.teacherBehaviour.label)}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderNotesOptionGroup(groupName, label, list, activeId, gridClass) {
    const itemsHtml = list
      .map((opt) => {
        const selected = opt.id === activeId;
        const swatchHtml = opt.swatch
          ? `<span class="nm-swatch" style="background:${opt.swatch}" aria-hidden="true"></span>`
          : '';
        return `
          <button
            type="button"
            class="pref-opt${selected ? ' is-selected' : ''}"
            data-nm-group="${groupName}"
            data-nm-id="${opt.id}"
            aria-pressed="${selected}"
          >
            <span class="pref-opt-top">
              <span class="pref-opt-ico"><i data-lucide="${opt.icon}"></i></span>
              <span class="pref-opt-title">${swatchHtml}${escapeHtml(opt.label)}</span>
              <span class="pref-opt-check" aria-hidden="true"><i data-lucide="check"></i></span>
            </span>
            <span class="pref-opt-sub">${escapeHtml(opt.subtitle)}</span>
          </button>
        `;
      })
      .join('');

    const cls = gridClass || `pref-grid-${list.length}`;
    return `
      <div class="pref-block">
        <div class="pref-label">${escapeHtml(label)}</div>
        <div class="pref-grid ${cls}" role="group" aria-label="${escapeHtml(label)}">
          ${itemsHtml}
        </div>
      </div>
    `;
  }

  function renderNotesAddonsSection() {
    const addonsList = global.PromptEngine.NOTES_OPTIONS.addons;
    const enabledCount = addonsList.filter((a) => Boolean(notesPrefs.addons[a.id])).length;

    const togglesHtml = addonsList
      .map((addon) => {
        const enabled = Boolean(notesPrefs.addons[addon.id]);
        return `
          <label class="nm-addon-toggle${enabled ? ' is-on' : ''}" data-addon-card="${addon.id}">
            <input
              type="checkbox"
              class="nm-addon-input"
              role="switch"
              data-nm-addon="${addon.id}"
              ${enabled ? 'checked' : ''}
            >
            <span class="nm-addon-main">
              <span class="nm-addon-ico"><i data-lucide="${addon.icon}"></i></span>
              <span class="nm-addon-text">
                <span class="nm-addon-title">${escapeHtml(addon.label)}</span>
                <span class="nm-addon-desc">${escapeHtml(addon.description)}</span>
              </span>
            </span>
            <span class="nm-switch" aria-hidden="true">
              <span class="nm-switch-thumb"></span>
            </span>
          </label>
        `;
      })
      .join('');

    return `
      <div class="pref-block">
        <div class="nm-addons-head">
          <div>
            <div class="pref-label" style="margin-bottom:0.15rem">Optional Add-ons (On / Off)</div>
            <p class="nm-addons-hint">Disabled add-ons are strictly excluded from the AI output and final PDF.</p>
          </div>
          <div class="nm-addons-tools">
            <span class="nm-addon-count" id="nm-addon-count">${enabledCount} of ${addonsList.length} enabled</span>
            <button type="button" class="sp-act-btn nm-mini-btn" id="nm-addons-all-on">All On</button>
            <button type="button" class="sp-act-btn nm-mini-btn" id="nm-addons-all-off">All Off</button>
          </div>
        </div>
        <div class="nm-addons-grid">
          ${togglesHtml}
        </div>
      </div>
    `;
  }

  function renderNotesPreferences(root) {
    const mount = $('#nm-preferences-mount', root);
    if (!mount) return;

    const opts = global.PromptEngine.NOTES_OPTIONS;
    mount.innerHTML = `
      <div class="sp-workspace">
        <div class="pref-engine clay">
          <div class="pref-head nm-head-row">
            <div>
              <span class="pref-badge" style="background:var(--b)"><i data-lucide="sliders"></i>Study Personalization</span>
              <h3>Adapt Notes to Your Level, Goal &amp; Subject</h3>
              <p class="pref-desc">These preferences are passed directly as input variables so the AI tailors complexity, terminology, and focus.</p>
            </div>
            <button type="button" class="sp-act-btn" id="nm-reset-btn" title="Restore default preferences">
              <i data-lucide="rotate-ccw"></i>Reset Defaults
            </button>
          </div>

          ${renderNotesOptionGroup('level', '1. Level', opts.levels, notesPrefs.level, 'pref-grid-3')}
          ${renderNotesOptionGroup('goal', '2. Goal', opts.goals, notesPrefs.goal, 'pref-grid-3')}
          ${renderNotesOptionGroup('subject', '3. Subject', opts.subjects, notesPrefs.subject, 'pref-grid-5')}
        </div>

        <div class="pref-engine clay">
          <div class="pref-head">
            <div>
              <span class="pref-badge" style="background:var(--pk)"><i data-lucide="file-sliders"></i>Notes &amp; PDF Customization</span>
              <h3>Choose Format, PDF Design &amp; Optional Add-ons</h3>
              <p class="pref-desc">Shape how your revision notes are structured and styled for PDF export—and toggle sections on or off.</p>
            </div>
          </div>

          ${renderNotesOptionGroup('notesFormat', 'Notes Format', opts.notesFormats, notesPrefs.notesFormat, 'pref-grid-4')}
          ${renderNotesOptionGroup('pdfDesign', 'PDF Design', opts.pdfDesigns, notesPrefs.pdfDesign, 'pref-grid-4')}
          ${renderNotesAddonsSection()}
        </div>
      </div>
    `;
  }

  function syncNotesPreferencesUI(root) {
    ['level', 'goal', 'subject', 'notesFormat', 'pdfDesign'].forEach((group) => {
      const activeId = notesPrefs[group];
      root.querySelectorAll(`.pref-opt[data-nm-group="${group}"]`).forEach((btn) => {
        const active = btn.dataset.nmId === activeId;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    });

    const addonsList = global.PromptEngine.NOTES_OPTIONS.addons;
    let enabledCount = 0;
    addonsList.forEach((addon) => {
      const enabled = Boolean(notesPrefs.addons[addon.id]);
      if (enabled) enabledCount += 1;
      const input = root.querySelector(`input[data-nm-addon="${addon.id}"]`);
      const card = root.querySelector(`[data-addon-card="${addon.id}"]`);
      if (input) input.checked = enabled;
      if (card) card.classList.toggle('is-on', enabled);
    });

    const countEl = $('#nm-addon-count', root);
    if (countEl) {
      countEl.textContent = `${enabledCount} of ${addonsList.length} enabled`;
    }
  }

  function renderQuizOptionGroup(groupName, label, list, activeId, gridClass) {
    const itemsHtml = list
      .map((opt) => {
        const selected = opt.id === activeId;
        return `
          <button
            type="button"
            class="pref-opt${selected ? ' is-selected' : ''}"
            data-qg-group="${groupName}"
            data-qg-id="${opt.id}"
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

    const cls = gridClass || `pref-grid-${list.length}`;
    return `
      <div class="pref-block">
        <div class="pref-label">${escapeHtml(label)}</div>
        <div class="pref-grid ${cls}" role="group" aria-label="${escapeHtml(label)}">
          ${itemsHtml}
        </div>
      </div>
    `;
  }

  function renderQuizPreferences(root) {
    const mount = $('#qg-preferences-mount', root);
    if (!mount) return;

    const opts = global.PromptEngine.QUIZ_OPTIONS;
    const isCustom = quizPrefs.questionCount === 'custom';

    mount.innerHTML = `
      <div class="pref-engine clay">
        <div class="pref-head nm-head-row">
          <div>
            <span class="pref-badge" style="background:var(--pk)"><i data-lucide="sliders-horizontal"></i>Quiz Personalization</span>
            <h3>Configure Your Interactive Quiz</h3>
            <p class="pref-desc">Select difficulty level, number of questions, and language. Your choices are placed directly into the prompt.</p>
          </div>
          <button type="button" class="sp-act-btn" id="qg-reset-btn" title="Restore default quiz settings">
            <i data-lucide="rotate-ccw"></i>Reset Defaults
          </button>
        </div>

        ${renderQuizOptionGroup('difficulty', '1. Difficulty Level', opts.difficulties, quizPrefs.difficulty, 'pref-grid-3')}
        ${renderQuizOptionGroup('questionCount', '2. Number of Questions', opts.questionCounts, quizPrefs.questionCount, 'pref-grid-5')}

        <div class="qg-custom-wrap" id="qg-custom-wrap"${isCustom ? '' : ' hidden'}>
          <label class="pref-label" for="qg-custom-count">Custom Number of Questions (1–100)</label>
          <div class="pref-input-wrap">
            <i data-lucide="hash"></i>
            <input
              id="qg-custom-count"
              type="number"
              min="1"
              max="100"
              step="1"
              inputmode="numeric"
              placeholder="Enter number of questions (e.g., 25)..."
              value="${escapeHtml(String(quizPrefs.customCount))}"
            >
          </div>
          <p class="qg-custom-hint">Enter any number between 1 and 100.</p>
        </div>

        ${renderQuizOptionGroup('language', '3. Language', opts.languages, quizPrefs.language, 'pref-grid-3')}
      </div>
    `;
  }

  function syncQuizPreferencesUI(root) {
    ['difficulty', 'questionCount', 'language'].forEach((group) => {
      const activeId = quizPrefs[group];
      root.querySelectorAll(`.pref-opt[data-qg-group="${group}"]`).forEach((btn) => {
        const active = btn.dataset.qgId === activeId;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    });

    const customWrap = $('#qg-custom-wrap', root);
    const customInput = $('#qg-custom-count', root);
    if (customWrap) {
      customWrap.hidden = quizPrefs.questionCount !== 'custom';
    }
    if (customInput && customInput.value !== String(quizPrefs.customCount)) {
      customInput.value = String(quizPrefs.customCount);
    }
  }

  function switchTool(toolId, root, shouldScroll = false) {
    activeToolId = toolId;
    renderToolCards(root);

    root.querySelectorAll('.sp-tool-panel').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== toolId;
    });

    const tool = global.PromptEngine.TOOLS.find((t) => t.id === toolId);
    if (tool && tool.status === 'coming_soon') {
      renderComingSoonSummary(root, toolId);
    }

    if (global.lucide) global.lucide.createIcons();

    if (shouldScroll) {
      const activePanel = root.querySelector(`.sp-tool-panel[data-panel="${toolId}"]`);
      const target = activePanel
        ? activePanel.querySelector('.pref-engine, .sp-soon-card, .sp-tool-intro') || activePanel
        : null;
      if (target) {
        const behavior =
          global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth';
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior, block: 'start' });
        });
      }
    }
  }

  function buildAndDisplayPrompt(root, shouldScroll = false) {
    const focusInput = $('#sp-extra-focus', root);
    const resultBox = $('#sp-result', root);
    const promptPre = $('#sp-prompt-output', root);
    const chipsEl = $('#sp-result-chips', root);
    const countEl = $('#sp-prompt-count', root);

    if (!resultBox || !promptPre) return;

    const personalization = global.PersonalizationEngine.getState();
    const extraFocus = focusInput ? focusInput.value : '';

    generatedPromptText = global.PromptEngine.buildPdfExplainerPrompt({
      personalization,
      extraFocus
    });
    hasGenerated = true;

    promptPre.textContent = generatedPromptText;

    const summary = global.PersonalizationEngine.getSummary();
    if (chipsEl) {
      const chips = [
        summary.studentName ? `Student: ${summary.studentName}` : 'Student: Direct ("you")',
        summary.language.label,
        summary.depth.label,
        summary.teacherBehaviour.label
      ];
      chipsEl.innerHTML = chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('');
    }

    if (countEl) {
      const words = generatedPromptText.trim().split(/\s+/).length;
      countEl.textContent = `${words} words • Ready to paste with your PDF`;
    }

    resultBox.hidden = false;
    if (global.lucide) global.lucide.createIcons();

    if (shouldScroll) {
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function buildAndDisplayQuizPrompt(root, shouldScroll = false) {
    const topicInput = $('#qg-topic', root);
    const contentInput = $('#qg-study-content', root);
    const customInput = $('#qg-custom-count', root);
    const resultBox = $('#qg-result', root);
    const promptPre = $('#qg-prompt-output', root);
    const chipsEl = $('#qg-result-chips', root);
    const countEl = $('#qg-prompt-count', root);

    if (!resultBox || !promptPre) return;

    if (quizPrefs.questionCount === 'custom' && customInput) {
      const parsed = parseInt(customInput.value, 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        quizPrefs.customCount = Math.min(parsed, 100);
        if (parsed > 100) customInput.value = '100';
      } else if (shouldScroll) {
        quizPrefs.customCount = 10;
        customInput.value = '10';
        notifyToast('Enter a number from 1 to 100 — defaulted to 10 questions.');
      }
      saveQuizPrefs();
    }

    const topic = topicInput ? topicInput.value : '';
    const studyContent = contentInput ? contentInput.value : '';

    generatedQuizPromptText = global.PromptEngine.buildQuizGeneratorPrompt({
      quizPrefs,
      topic,
      studyContent
    });
    qgHasGenerated = true;

    promptPre.textContent = generatedQuizPromptText;

    const opts = global.PromptEngine.QUIZ_OPTIONS;
    const difficultyLabel = (opts.difficulties.find((d) => d.id === quizPrefs.difficulty) || opts.difficulties[1]).label;
    const languageLabel = (opts.languages.find((l) => l.id === quizPrefs.language) || opts.languages[0]).label;
    const resolvedCount = global.PromptEngine.resolveQuizQuestionCount(quizPrefs);

    if (chipsEl) {
      const chips = [
        `Difficulty: ${difficultyLabel}`,
        `Questions: ${resolvedCount}${quizPrefs.questionCount === 'custom' ? ' (Custom)' : ''}`,
        `Language: ${languageLabel}`
      ];
      if (topic.trim()) {
        chips.push(`Topic: ${topic.trim()}`);
      }
      chipsEl.innerHTML = chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('');
    }

    if (countEl) {
      const words = generatedQuizPromptText.trim().split(/\s+/).length;
      countEl.textContent = `${words} words • Ready to run your interactive quiz`;
    }

    resultBox.hidden = false;
    if (global.lucide) global.lucide.createIcons();

    if (shouldScroll) {
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function buildAndDisplayNotesPrompt(root, shouldScroll = false) {
    const focusInput = $('#nm-chapter-focus', root);
    const contentInput = $('#nm-chapter-content', root);
    const resultBox = $('#nm-result', root);
    const promptPre = $('#nm-prompt-output', root);
    const chipsEl = $('#nm-result-chips', root);
    const countEl = $('#nm-prompt-count', root);

    if (!resultBox || !promptPre) return;

    const personalization = global.PersonalizationEngine.getState();
    const chapterFocus = focusInput ? focusInput.value : '';
    const chapterContent = contentInput ? contentInput.value : '';

    generatedNotesPromptText = global.PromptEngine.buildNotesGeneratorPrompt({
      personalization,
      notesPrefs,
      chapterFocus,
      chapterContent
    });
    nmHasGenerated = true;

    promptPre.textContent = generatedNotesPromptText;

    const opts = global.PromptEngine.NOTES_OPTIONS;
    const find = (k, id) => opts[k].find((o) => o.id === id) || opts[k][0];
    const pSummary = global.PersonalizationEngine.getSummary();
    const levelLabel = find('levels', notesPrefs.level).label;
    const goalLabel = find('goals', notesPrefs.goal).label;
    const subjectLabel = find('subjects', notesPrefs.subject).label;
    const formatLabel = find('notesFormats', notesPrefs.notesFormat).label;
    const designLabel = find('pdfDesigns', notesPrefs.pdfDesign).label;
    const enabledCount = opts.addons.filter((a) => Boolean(notesPrefs.addons[a.id])).length;
    const disabledCount = opts.addons.length - enabledCount;

    if (chipsEl) {
      const chips = [
        pSummary.language.label,
        `Level: ${levelLabel}`,
        `Goal: ${goalLabel}`,
        `Subject: ${subjectLabel}`,
        `Format: ${formatLabel}`,
        `PDF: ${designLabel}`,
        `Add-ons: ${enabledCount}/${opts.addons.length} on${disabledCount ? ` (${disabledCount} excluded)` : ''}`
      ];
      chipsEl.innerHTML = chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('');
    }

    if (countEl) {
      const words = generatedNotesPromptText.trim().split(/\s+/).length;
      countEl.textContent = `${words} words • Ready to generate PDF revision notes`;
    }

    resultBox.hidden = false;
    if (global.lucide) global.lucide.createIcons();

    if (shouldScroll) {
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function buildAndDisplayQuizPrompt(root, shouldScroll = false) {
    const topicInput = $('#qg-topic', root);
    const contentInput = $('#qg-study-content', root);
    const customInput = $('#qg-custom-count', root);
    const resultBox = $('#qg-result', root);
    const promptPre = $('#qg-prompt-output', root);
    const chipsEl = $('#qg-result-chips', root);
    const countEl = $('#qg-prompt-count', root);

    if (!resultBox || !promptPre) return;

    if (quizPrefs.questionCount === 'custom' && customInput) {
      const parsed = parseInt(customInput.value, 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        quizPrefs.customCount = Math.min(parsed, 100);
        if (parsed > 100) customInput.value = '100';
      } else if (shouldScroll) {
        quizPrefs.customCount = 10;
        customInput.value = '10';
        notifyToast('Enter a number from 1 to 100 — defaulted to 10 questions.');
      }
      saveQuizPrefs();
    }

    const topic = topicInput ? topicInput.value : '';
    const studyContent = contentInput ? contentInput.value : '';

    generatedQuizPromptText = global.PromptEngine.buildQuizGeneratorPrompt({
      quizPrefs,
      topic,
      studyContent
    });
    qgHasGenerated = true;

    promptPre.textContent = generatedQuizPromptText;

    const opts = global.PromptEngine.QUIZ_OPTIONS;
    const difficultyLabel = (opts.difficulties.find((d) => d.id === quizPrefs.difficulty) || opts.difficulties[1]).label;
    const languageLabel = (opts.languages.find((l) => l.id === quizPrefs.language) || opts.languages[0]).label;
    const resolvedCount = global.PromptEngine.resolveQuizQuestionCount(quizPrefs);

    if (chipsEl) {
      const chips = [
        `Difficulty: ${difficultyLabel}`,
        `Questions: ${resolvedCount}${quizPrefs.questionCount === 'custom' ? ' (Custom)' : ''}`,
        `Language: ${languageLabel}`
      ];
      if (topic.trim()) {
        chips.push(`Topic: ${topic.trim()}`);
      }
      chipsEl.innerHTML = chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('');
    }

    if (countEl) {
      const words = generatedQuizPromptText.trim().split(/\s+/).length;
      countEl.textContent = `${words} words • Ready to run your interactive quiz`;
    }

    resultBox.hidden = false;
    if (global.lucide) global.lucide.createIcons();

    if (shouldScroll) {
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function copyText(text, copyBtn, toastMsg) {
    if (!text) return;
    const labelEl = copyBtn ? copyBtn.querySelector('span') : null;

    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand('copy');
      } catch {}
      area.remove();
    }

    if (ok) {
      notifyToast(toastMsg);
      if (copyBtn && labelEl) {
        const prev = labelEl.textContent;
        labelEl.textContent = 'Copied!';
        copyBtn.classList.add('done');
        setTimeout(() => {
          labelEl.textContent = prev;
          copyBtn.classList.remove('done');
        }, 1800);
      }
    } else {
      notifyToast('Copy failed — please select and copy the text manually.');
    }
  }

  function downloadPromptTxt(text, prefix) {
    if (!text) return;
    const summary = global.PersonalizationEngine.getSummary();
    const slug = (summary.studentName || 'student')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'student';

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prefix}-${slug}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notifyToast('Prompt downloaded as .txt!');
  }

  function bindNotesEvents(root) {
    const prefsMount = $('#nm-preferences-mount', root);
    if (prefsMount) {
      prefsMount.addEventListener('click', (e) => {
        const optBtn = e.target.closest('.pref-opt[data-nm-group]');
        if (optBtn) {
          const group = optBtn.dataset.nmGroup;
          const id = optBtn.dataset.nmId;
          if (!group || !id) return;
          notesPrefs[group] = id;
          saveNotesPrefs();
          syncNotesPreferencesUI(root);
          if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
          return;
        }

        if (e.target.closest('#nm-reset-btn')) {
          notesPrefs = cloneDefaultNotesPrefs();
          saveNotesPrefs();
          syncNotesPreferencesUI(root);
          if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
          notifyToast('Notes Maker preferences reset to defaults.');
          return;
        }

        if (e.target.closest('#nm-addons-all-on')) {
          global.PromptEngine.NOTES_OPTIONS.addons.forEach((a) => {
            notesPrefs.addons[a.id] = true;
          });
          saveNotesPrefs();
          syncNotesPreferencesUI(root);
          if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
          return;
        }

        if (e.target.closest('#nm-addons-all-off')) {
          global.PromptEngine.NOTES_OPTIONS.addons.forEach((a) => {
            notesPrefs.addons[a.id] = false;
          });
          saveNotesPrefs();
          syncNotesPreferencesUI(root);
          if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
        }
      });

      prefsMount.addEventListener('change', (e) => {
        const input = e.target.closest('input[data-nm-addon]');
        if (!input) return;
        const addonId = input.dataset.nmAddon;
        notesPrefs.addons[addonId] = input.checked;
        saveNotesPrefs();
        syncNotesPreferencesUI(root);
        if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
      });
    }

    const genBtn = $('#nm-generate-btn', root);
    if (genBtn) {
      genBtn.addEventListener('click', () => buildAndDisplayNotesPrompt(root, true));
    }

    const focusInput = $('#nm-chapter-focus', root);
    if (focusInput) {
      focusInput.addEventListener('input', () => {
        if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
      });
    }

    const contentInput = $('#nm-chapter-content', root);
    if (contentInput) {
      contentInput.addEventListener('input', () => {
        if (nmHasGenerated) buildAndDisplayNotesPrompt(root, false);
      });
    }

    const copyBtn = $('#nm-copy-btn', root);
    if (copyBtn) {
      copyBtn.addEventListener('click', () =>
        copyText(
          generatedNotesPromptText,
          copyBtn,
          'Notes prompt copied! Paste it with your PDF or chapter text in ChatGPT, Gemini, or Claude.'
        )
      );
    }

    const downloadBtn = $('#nm-download-btn', root);
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () =>
        downloadPromptTxt(generatedNotesPromptText, 'notes-maker-prompt')
      );
    }

    const regenBtn = $('#nm-regen-btn', root);
    if (regenBtn) {
      regenBtn.addEventListener('click', () => buildAndDisplayNotesPrompt(root, false));
    }
  }

  function bindQuizEvents(root) {
    const prefsMount = $('#qg-preferences-mount', root);
    if (prefsMount) {
      prefsMount.addEventListener('click', (e) => {
        const optBtn = e.target.closest('.pref-opt[data-qg-group]');
        if (optBtn) {
          const group = optBtn.dataset.qgGroup;
          const id = optBtn.dataset.qgId;
          if (!group || !id) return;
          quizPrefs[group] = id;
          saveQuizPrefs();
          syncQuizPreferencesUI(root);
          if (group === 'questionCount' && id === 'custom') {
            const customInput = $('#qg-custom-count', root);
            if (customInput) customInput.focus();
          }
          if (qgHasGenerated) buildAndDisplayQuizPrompt(root, false);
          return;
        }

        if (e.target.closest('#qg-reset-btn')) {
          quizPrefs = cloneDefaultQuizPrefs();
          saveQuizPrefs();
          syncQuizPreferencesUI(root);
          if (qgHasGenerated) buildAndDisplayQuizPrompt(root, false);
          notifyToast('Quiz Generator preferences reset to defaults.');
        }
      });

      prefsMount.addEventListener('input', (e) => {
        if (!e.target.matches('#qg-custom-count')) return;
        const parsed = parseInt(e.target.value, 10);
        if (Number.isFinite(parsed) && parsed >= 1) {
          quizPrefs.customCount = Math.min(parsed, 100);
          saveQuizPrefs();
          if (qgHasGenerated) buildAndDisplayQuizPrompt(root, false);
        }
      });
    }

    const genBtn = $('#qg-generate-btn', root);
    if (genBtn) {
      genBtn.addEventListener('click', () => buildAndDisplayQuizPrompt(root, true));
    }

    const topicInput = $('#qg-topic', root);
    if (topicInput) {
      topicInput.addEventListener('input', () => {
        if (qgHasGenerated) buildAndDisplayQuizPrompt(root, false);
      });
    }

    const contentInput = $('#qg-study-content', root);
    if (contentInput) {
      contentInput.addEventListener('input', () => {
        if (qgHasGenerated) buildAndDisplayQuizPrompt(root, false);
      });
    }

    const copyBtn = $('#qg-copy-btn', root);
    if (copyBtn) {
      copyBtn.addEventListener('click', () =>
        copyText(
          generatedQuizPromptText,
          copyBtn,
          'Quiz prompt copied! Paste it with your PDF or study text in ChatGPT, Gemini, or Claude.'
        )
      );
    }

    const downloadBtn = $('#qg-download-btn', root);
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () =>
        downloadPromptTxt(generatedQuizPromptText, 'quiz-generator-prompt')
      );
    }

    const regenBtn = $('#qg-regen-btn', root);
    if (regenBtn) {
      regenBtn.addEventListener('click', () => buildAndDisplayQuizPrompt(root, false));
    }
  }

  function bindEvents(root) {
    const cardsContainer = $('#sp-tool-cards', root);
    if (cardsContainer) {
      cardsContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.sp-tool-card');
        if (!card) return;
        switchTool(card.dataset.toolId, root, true);
      });
    }

    const genBtn = $('#sp-generate-btn', root);
    if (genBtn) {
      genBtn.addEventListener('click', () => buildAndDisplayPrompt(root, true));
    }

    const focusInput = $('#sp-extra-focus', root);
    if (focusInput) {
      focusInput.addEventListener('input', () => {
        if (hasGenerated) buildAndDisplayPrompt(root, false);
      });
    }

    // Auto-refresh generated prompts live when any shared personalization setting changes
    global.PersonalizationEngine.subscribe(() => {
      if (hasGenerated) {
        buildAndDisplayPrompt(root, false);
      }
      if (nmHasGenerated) {
        buildAndDisplayNotesPrompt(root, false);
      }
      const activeTool = global.PromptEngine.TOOLS.find((t) => t.id === activeToolId);
      if (activeTool && activeTool.status === 'coming_soon') {
        renderComingSoonSummary(root, activeToolId);
        if (global.lucide) global.lucide.createIcons();
      }
    });

    const copyBtn = $('#sp-copy-btn', root);
    if (copyBtn) {
      copyBtn.addEventListener('click', () =>
        copyText(
          generatedPromptText,
          copyBtn,
          'Prompt copied! Paste it with your PDF in ChatGPT, Gemini, or Claude.'
        )
      );
    }

    const downloadBtn = $('#sp-download-btn', root);
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () =>
        downloadPromptTxt(generatedPromptText, 'pdf-explainer-prompt')
      );
    }

    const regenBtn = $('#sp-regen-btn', root);
    if (regenBtn) regenBtn.addEventListener('click', () => buildAndDisplayPrompt(root, false));

    bindNotesEvents(root);
    bindQuizEvents(root);
  }

  function init() {
    if (initialized) return;
    const root = document.getElementById('prompts-page');
    if (!root) return;

    initialized = true;
    renderToolCards(root);
    global.PersonalizationEngine.render($('#sp-personalization-mount', root));
    global.PersonalizationEngine.render($('#nm-personalization-mount', root));
    renderNotesPreferences(root);
    renderQuizPreferences(root);
    bindEvents(root);

    if (global.lucide) {
      global.lucide.createIcons();
    }
  }

  global.StudyPromptsPage = {
    init
  };
})(window);
