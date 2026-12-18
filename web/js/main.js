/**
 * ============================================================================
 * PANKAJ STUDY - APPLICATION LOGIC
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Utility Helpers
  // --------------------------------------------------------------------------
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // Toast notification system
  let toastTimer;
  function toast(message) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = message;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }
  window.showToast = toast;

  // --------------------------------------------------------------------------
  // Initialize Dynamic Text & Links from CONFIG
  // --------------------------------------------------------------------------
  function initContent() {
    // Populate text tags
    $$("[data-t]").forEach((el) => {
      if (CONFIG.text[el.dataset.t]) {
        el.textContent = CONFIG.text[el.dataset.t];
      }
    });

    // Copyright year
    const yrEl = $("#yr");
    if (yrEl) yrEl.textContent = new Date().getFullYear();

    // Social & Contact links
    ["#ig", "#fig"].forEach((sel) => {
      const el = $(sel);
      if (el) el.href = CONFIG.instagram;
    });

    ["#em", "#fem"].forEach((sel) => {
      const el = $(sel);
      if (el) el.href = `mailto:${CONFIG.email}`;
    });

    const femEl = $("#fem");
    if (femEl) femEl.textContent = CONFIG.email;

    // Hero animated headline
    const heroH1 = $("#h1");
    if (heroH1) {
      const hl = (word, idx, isHl) =>
        `<span class="w"><span style="--i:${idx}">${isHl ? `<span class="hl">${word}</span>` : word}</span></span> `;
      heroH1.innerHTML =
        hl("Study", 0) +
        hl("Smart.", 1, true) +
        "<br>" +
        hl("Not", 2) +
        hl("Boring.", 3);
    }

    // Marquee text
    const marquee = $("#mq");
    if (marquee) {
      marquee.innerHTML = Array(8)
        .fill("Study smart ✦ Save time ✦ Learn better ✦ Use AI well ✦ ")
        .join("");
    }
  }

  // --------------------------------------------------------------------------
  // Image Loader with Fallback
  // --------------------------------------------------------------------------
  function renderPhoto(container, src, alt, label) {
    if (!container) return;
    const img = new Image();
    img.alt = alt;
    img.decoding = "async";
    img.onerror = () => {
      container.innerHTML = `
        <div class="ph">
          <div>
            <i data-lucide="image" style="width:40px;height:40px"></i><br>
            ${label}<br>
            <small>Set image URL in js/config.js</small>
          </div>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
    };
    img.src = src;
    container.appendChild(img);
  }

  function initPhotos() {
    renderPhoto($("#heroFrame"), CONFIG.heroImage, "Pankaj Kumar, founder of Pankaj Study", "Hero photo");
    renderPhoto($("#aboutFrame"), CONFIG.aboutImage, "Pankaj Kumar introducing Pankaj Study", "About photo");
  }

  // --------------------------------------------------------------------------
  // Video Workshop Player
  // --------------------------------------------------------------------------
  function parseVideoEmbedUrl(url) {
    if (!url) return "";
    try {
      const parsed = new URL(url);
      let id = "";
      if (parsed.hostname.includes("youtu.be")) {
        id = parsed.pathname.slice(1);
      } else {
        id = parsed.searchParams.get("v") || (parsed.pathname.match(/\/(embed|shorts)\/([\w-]+)/) || [])[2];
      }
      return id ? `https://www.youtube.com/embed/${id}?rel=0&autoplay=1` : "";
    } catch (_) {
      return "";
    }
  }

  function initVideo() {
    const videoContainer = $("#vid");
    if (!videoContainer) return;

    const embedUrl = parseVideoEmbedUrl(CONFIG.workshopVideoUrl);

    videoContainer.innerHTML = `
      <div class="vph">
        ${embedUrl ? "" : `
          <div class="vph-pop" id="vphPop" role="status" aria-live="polite">
            <span class="vph-pop-ico" aria-hidden="true"><i data-lucide="message-circle"></i></span>
            <div>
              <strong>Workshop Under Development</strong>
              <span>Coming soon! Practical AI study sessions are on the way.</span>
            </div>
            <button type="button" class="vph-pop-close" id="vphPopClose" aria-label="Close notice">
              <i data-lucide="x"></i>
            </button>
          </div>
        `}
        <div>
          <button class="play" id="play" aria-label="Play workshop video">
            <i data-lucide="play"></i>
          </button>
          <strong>${embedUrl ? "Press play to watch" : "Workshop Coming Soon"}</strong>
          ${embedUrl ? "" : "<small>This workshop is currently under development and will be live soon.</small>"}
        </div>
      </div>
    `;

    const popBox = $("#vphPop");
    const popClose = $("#vphPopClose");
    if (popClose && popBox) {
      popClose.onclick = () => {
        popBox.hidden = true;
      };
    }

    const playBtn = $("#play");
    if (playBtn) {
      playBtn.onclick = () => {
        if (embedUrl) {
          videoContainer.innerHTML = `
            <iframe
              src="${embedUrl}"
              title="Learn to Use AI for Studying"
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowfullscreen
              loading="lazy">
            </iframe>
          `;
        } else {
          if (popBox) {
            popBox.hidden = false;
            popBox.style.animation = "none";
            void popBox.offsetWidth;
            popBox.style.animation = "";
          }
          toast("Workshop is under development — coming soon!");
        }
      };
    }
  }

  // --------------------------------------------------------------------------
  // Scroll Animation Reveal
  // --------------------------------------------------------------------------
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  function revealObserver() {
    $$(".rv:not(.in)").forEach((el) => io.observe(el));
  }

  // --------------------------------------------------------------------------
  // Navigation & Page Routing
  // --------------------------------------------------------------------------
  function initNavigation() {
    const burger = $("#burger");
    const links = $("#links");

    if (burger && links) {
      burger.onclick = () => {
        const isOpen = links.classList.toggle("open");
        burger.setAttribute("aria-expanded", isOpen);
      };

      links.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
          links.classList.remove("open");
          burger.setAttribute("aria-expanded", false);
        }
      });
    }

    function handleRoute() {
      const hash = location.hash.slice(1) || "home";
      const isPromptsPage = hash === "prompts" || hash === "study-prompts";

      document.body.classList.toggle("pp", isPromptsPage);

      $$(".links a[data-n]").forEach((a) => {
        a.classList.toggle("on", a.dataset.n === (isPromptsPage ? "prompts" : hash));
      });

      if (isPromptsPage) {
        if (window.StudyPromptsPage) {
          window.StudyPromptsPage.init();
        }
        window.scrollTo(0, 0);
      } else {
        const targetSection = document.getElementById(hash);
        requestAnimationFrame(() => {
          if (targetSection) {
            targetSection.scrollIntoView();
          } else {
            window.scrollTo(0, 0);
          }
        });
      }

      revealObserver();
    }

    window.addEventListener("hashchange", handleRoute);
    handleRoute();
  }

  // --------------------------------------------------------------------------
  // Tools Coming-Soon Link Feedback
  // --------------------------------------------------------------------------
  function initTools() {
    $$(".tool-soon-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const label = btn.dataset.toolPending || "This link";
        toast(`${label} link coming soon!`);
      });
    });
  }

  // --------------------------------------------------------------------------
  // Bootstrapping
  // --------------------------------------------------------------------------
  function init() {
    initContent();
    initPhotos();
    initVideo();
    initTools();
    initNavigation();
    if (window.lucide) lucide.createIcons();
    revealObserver();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
