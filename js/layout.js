/* Shared Layout: Sticky Navigation, SVG Icon Set, Keyboard Ctrl+K Palette, Card Spotlight, Theme Toggle & Modals */
(function () {
  const NAV_ITEMS = [
    { id: "about", label: "About", href: "/" },
    { id: "publications", label: "Publications", href: "/publications/" },
    { id: "research", label: "Research", href: "/research/" },
    { id: "cv", label: "CV", href: "/cv/" },
    { id: "contact", label: "Contact", href: "/contact/" }
  ];

  window.Icons = {
    scholar: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    orcid: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 10v6"/><circle cx="8" cy="7" r=".6" fill="currentColor"/><path d="M12 10h2.5a3 3 0 0 1 0 6H12v-6z"/></svg>',
    github: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    researchgate: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    email: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    trend: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    layers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    award: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    file: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>'
  };

  function getStoredTheme() {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      btn.innerHTML = theme === "dark"
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
  }

  window.bindSpotlightCards = function (root = document) {
    root.querySelectorAll(".kpi-card, .interactive-card").forEach((card) => {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = "1";
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  };

  function initScrollHelpers() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.prepend(bar);

    const topBtn = document.createElement("button");
    topBtn.className = "back-to-top";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(topBtn);

    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = max > 0 ? `${Math.min(100, (window.scrollY / max) * 100)}%` : "0%";
      topBtn.classList.toggle("show", window.scrollY > 360);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    els.forEach((el) => io.observe(el));
  }

  async function openQuickSearch() {
    let pubs = [];
    try {
      if (window.SiteData) {
        const data = await window.SiteData.loadPublications();
        pubs = data.publications || [];
      }
    } catch {}

    window.openModal(
      "Quick Search",
      `
        <input
          type="search"
          id="cmdSearchInput"
          class="input-field"
          style="width:100%; font-size:0.94rem; padding:10px 14px;"
          placeholder="Search 20 Google Scholar papers, venues, years, or pages..."
          autocomplete="off"
        />
        <div class="cmd-results" id="cmdResults"></div>
        <div style="margin-top:10px; font-family:var(--font-mono); font-size:0.71rem; color:var(--ink-muted); display:flex; justify-content:space-between;">
          <span>Use &uarr; &darr; and Enter to open</span>
          <span>Esc to close</span>
        </div>
      `
    );

    const input = document.getElementById("cmdSearchInput");
    const resultsEl = document.getElementById("cmdResults");
    const esc = (s) => (window.SiteData ? window.SiteData.escapeHtml(s) : String(s || ""));
    let selectedIdx = 0;

    function updateSelection() {
      const items = resultsEl.querySelectorAll(".cmd-item");
      items.forEach((el, idx) => el.classList.toggle("selected", idx === selectedIdx));
      if (items[selectedIdx]) {
        items[selectedIdx].scrollIntoView({ block: "nearest" });
      }
    }

    function renderResults(q) {
      const query = (q || "").trim().toLowerCase();
      selectedIdx = 0;

      const pageMatches = NAV_ITEMS.filter(
        (n) => !query || n.label.toLowerCase().includes(query)
      ).map(
        (n) => `
          <a class="cmd-item" href="${n.href}">
            <div>
              <div style="font-weight:600; font-size:0.89rem;">${esc(n.label)}</div>
              <div style="font-size:0.77rem; color:var(--ink-muted);">Go to ${esc(n.href)}</div>
            </div>
            <span class="chip">Page</span>
          </a>
        `
      );

      const pubMatches = pubs
        .filter((p) => {
          if (!query) return true;
          const hay = `${p.title} ${p.authors} ${p.venue} ${p.year} ${p.type}`.toLowerCase();
          return hay.includes(query);
        })
        .slice(0, query ? 12 : 5)
        .map(
          (p) => `
          <a class="cmd-item" href="${esc((p.links && p.links.scholar) || "/publications/")}" target="_blank" rel="noopener">
            <div style="min-width:0;">
              <div style="font-weight:600; font-size:0.87rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(p.title)}</div>
              <div style="font-size:0.76rem; color:var(--ink-muted);">${esc(p.venue)} (${esc(p.year || "")})</div>
            </div>
            <span class="cite-pill ${p.citations >= 20 ? "hot" : ""}" style="flex-shrink:0;">${p.citations || 0} cites</span>
          </a>
        `
        );

      resultsEl.innerHTML =
        [...pubMatches, ...pageMatches].join("") ||
        `<div style="padding:18px; text-align:center; color:var(--ink-muted); font-size:0.88rem;">No matching publications or pages.</div>`;
      updateSelection();
    }

    renderResults("");
    input.addEventListener("input", (e) => renderResults(e.target.value));
    input.addEventListener("keydown", (e) => {
      const items = resultsEl.querySelectorAll(".cmd-item");
      if (!items.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
        updateSelection();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
        updateSelection();
      } else if (e.key === "Enter") {
        e.preventDefault();
        items[selectedIdx].click();
      }
    });
    setTimeout(() => input.focus(), 20);
  }

  function initHeaderFooter() {
    initScrollHelpers();
    const activePage = document.body.getAttribute("data-page") || "about";
    const headerHost = document.getElementById("site-header");
    if (headerHost) {
      const linksHtml = NAV_ITEMS.map(
        (item) =>
          `<li><a href="${item.href}" class="${item.id === activePage ? "active" : ""}">${item.label}</a></li>`
      ).join("");

      const mobileLinksHtml = NAV_ITEMS.map(
        (item) =>
          `<a href="${item.href}" class="${item.id === activePage ? "active" : ""}">${item.label}</a>`
      ).join("");

      headerHost.innerHTML = `
        <header class="site-header">
          <div class="container nav-inner">
            <a class="brand" href="/">
              <span class="brand-monogram">GD</span>
              <span>Getamesay Haile Dagnaw</span>
              <span class="brand-tag">AI Researcher</span>
            </a>
            <div class="nav-right">
              <nav aria-label="Primary Navigation">
                <ul class="nav-links">${linksHtml}</ul>
              </nav>
              <button class="search-trigger" id="quickSearchBtn" type="button" title="Search papers and pages (Ctrl+K)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <span>Search</span>
                <span class="kbd-hint">Ctrl K</span>
              </button>
              <button class="icon-btn" id="themeToggle" title="Toggle light/dark mode" aria-label="Toggle color theme"></button>
              <button class="icon-btn mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu" aria-expanded="false">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
              </button>
            </div>
          </div>
          <div class="mobile-drawer" id="mobileDrawer">${mobileLinksHtml}</div>
        </header>
      `;

      const menuBtn = document.getElementById("mobileMenuBtn");
      const drawer = document.getElementById("mobileDrawer");
      menuBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });

      document.getElementById("themeToggle").addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(current === "dark" ? "light" : "dark");
      });

      document.getElementById("quickSearchBtn").addEventListener("click", openQuickSearch);
    }

    const footerHost = document.getElementById("site-footer");
    if (footerHost) {
      const year = new Date().getFullYear();
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="container footer-inner">
            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
              <span>&copy; ${year} Getamesay Haile Dagnaw · <a class="lab-link" href="https://ai4healthlab.github.io/" target="_blank" rel="noopener">AI4Health Lab</a>, Griffith University</span>
              <span title="Site visits (today / total)" style="display:inline-flex; align-items:center;">
                <img
                  src="https://hits.sh/gechhaile.github.io.svg?style=flat-square&label=Visits&color=1d4ed8&labelColor=334155"
                  alt="Site visits"
                  loading="lazy"
                  style="height:20px; border-radius:4px;"
                  onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='https://visitor-badge.laobi.icu/badge?page_id=gechhaile.github.io&left_text=Visits';}else{this.parentElement.style.display='none';}"
                />
              </span>
            </div>
            <div class="footer-links">
              <a href="/">About</a>
              <a href="/publications/">Publications</a>
              <a href="/research/">Research</a>
              <a href="/cv/">CV</a>
              <a href="/contact/">Contact</a>
              <a href="https://scholar.google.com/citations?user=hysM12MAAAAJ" target="_blank" rel="noopener">Google Scholar</a>
              <a href="https://github.com/gechhaile" target="_blank" rel="noopener">GitHub</a>
            </div>
          </div>
        </footer>
        <div class="toast" id="toast" role="status" aria-live="polite"></div>
        <div class="modal-backdrop" id="appModal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <h3 id="modalTitle" style="margin:0;">Details</h3>
              <button class="icon-btn" id="modalCloseBtn" aria-label="Close modal">&times;</button>
            </div>
            <div id="modalBody"></div>
          </div>
        </div>
      `;

      const modal = document.getElementById("appModal");
      document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal();
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          openQuickSearch();
        }
      });
    }

    applyTheme(getStoredTheme());
    initScrollReveal();
    window.bindSpotlightCards();
  }

  let toastTimer = null;
  window.showToast = function (message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  };

  window.openModal = function (title, htmlContent) {
    const modal = document.getElementById("appModal");
    if (!modal) return;
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = htmlContent;
    modal.classList.add("open");
  };

  window.closeModal = function () {
    const modal = document.getElementById("appModal");
    if (modal) modal.classList.remove("open");
  };

  window.animateCount = function (el, target, duration = 680) {
    if (!el) return;
    const end = Number(target);
    if (isNaN(end)) {
      el.textContent = String(target ?? "N/A");
      return;
    }
    const startTime = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(end * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  /* Interactive Concept-Graph Canvas for Hero */
  window.initHeroGraphCanvas = function (canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    const pointer = { x: -999, y: -999 };
    const nodes = [];
    const NODE_COUNT = 24;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seedNodes() {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: 1.8 + Math.random() * 2.1
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const nodeColor = isDark ? "rgba(56, 189, 248, 0.5)" : "rgba(29, 78, 216, 0.32)";
      const lineBase = isDark ? "56, 189, 248" : "29, 78, 216";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          const dxp = pointer.x - n.x;
          const dyp = pointer.y - n.y;
          const dp = Math.hypot(dxp, dyp);
          if (dp < 140 && dp > 1) {
            n.x += (dxp / dp) * 0.32;
            n.y += (dyp / dp) * 0.32;
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(${lineBase}, ${(1 - d / 130) * (isDark ? 0.22 : 0.14)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = nodeColor;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) requestAnimationFrame(draw);
    }

    resize();
    seedNodes();
    draw();

    window.addEventListener("resize", () => {
      resize();
      seedNodes();
    });

    canvas.parentElement.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener("mouseleave", () => {
      pointer.x = -999;
      pointer.y = -999;
    });
  };

  applyTheme(getStoredTheme());
  document.addEventListener("DOMContentLoaded", initHeaderFooter);
})();
