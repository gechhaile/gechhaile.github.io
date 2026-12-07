/* Shared Data Loader, Dual-Mode Google Scholar Charts, Shared Topic Rules & APA/BibTeX Cite Modal */
window.SiteData = (function () {
  let profileCache = null;
  let pubsCache = null;

  const TOPICS = [
    {
      key: "all",
      label: "All Topics",
      keywords: []
    },
    {
      key: "xai",
      label: "Explainable AI (XAI)",
      keywords: ["explainable", "interpretable", "dcg-net", "xai", "concept"]
    },
    {
      key: "medical",
      label: "Medical Image Analysis",
      keywords: ["histopathology", "hematology", "white blood cell", "skin cancer", "chest x-ray", "pneumonia", "tuberculosis", "biomedical", "nuclei", "medical", "respiratory"]
    },
    {
      key: "multimodal",
      label: "Multimodal & Foundation Models",
      keywords: ["multimodal", "vision transformer", "mdeit", "sam ", "cross-attention", "hybrid model"]
    },
    {
      key: "applied",
      label: "Applied DL, NLP & Networks",
      keywords: ["amharic", "vanet", "vehicular", "4g", "5g", "rainfall", "baseflow", "montmorillonite", "rsm"]
    }
  ];

  function matchesTopic(pub, topicKey) {
    if (!topicKey || topicKey === "all") return true;
    const topic = TOPICS.find((t) => t.key === topicKey);
    if (!topic) return true;
    const hay = `${pub.title || ""} ${pub.venue || ""}`.toLowerCase();
    return topic.keywords.some((kw) => hay.includes(kw));
  }

  function countByTopic(publications, topicKey) {
    return (publications || []).filter((p) => matchesTopic(p, topicKey)).length;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function highlightAuthor(authors) {
    const safe = escapeHtml(authors || "Getamesay Haile Dagnaw");
    return safe.replace(
      /(Getamesay Haile Dagnaw|GH Dagnaw|G\.?\s*H\.?\s*Dagnaw|G\.?\s*Dagnaw|G\.?\s*Haile|Dagnaw,\s*G\.?\s*H\.?)/gi,
      "<strong>$1</strong>"
    );
  }

  function getScholarUrl(profile) {
    const links = (profile && profile.links) || {};
    if (links.googleScholarId && links.googleScholarId.trim()) {
      return `https://scholar.google.com/citations?user=${encodeURIComponent(links.googleScholarId.trim())}&hl=en`;
    }
    return links.googleScholarUrl || "https://scholar.google.com/citations?user=hysM12MAAAAJ&hl=en";
  }

  async function loadProfile() {
    if (profileCache) return profileCache;
    const res = await fetch("data/profile.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to load profile.json");
    profileCache = await res.json();
    return profileCache;
  }

  async function loadPublications() {
    if (pubsCache) return pubsCache;
    const res = await fetch("data/publications.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to load publications.json");
    pubsCache = await res.json();
    return pubsCache;
  }

  function typeBadgeHtml(type) {
    if (type === "journal") return '<span class="badge-type badge-journal">Journal</span>';
    if (type === "conference") return '<span class="badge-type badge-conference">Conference</span>';
    return '<span class="badge-type badge-preprint">Preprint</span>';
  }

  function formatApaCitation(pub) {
    const authors = pub.authors || "Dagnaw, G. H.";
    const year = pub.year ? `(${pub.year})` : "(n.d.)";
    const title = pub.title || "";
    const venue = pub.venue ? ` ${pub.venue}.` : "";
    const doi = pub.links && pub.links.doi ? ` ${pub.links.doi}` : "";
    return `${authors} ${year}. ${title}.${venue}${doi}`;
  }

  function buildCumulativeSvg(yearly) {
    if (!yearly || yearly.length < 2) return "";
    let running = 0;
    const cumData = yearly.map((d) => {
      running += d.citations || 0;
      return { year: d.year, yearly: d.citations || 0, total: running };
    });

    const W = 440;
    const H = 152;
    const padX = 32;
    const padTop = 24;
    const padBottom = 26;
    const plotH = H - padTop - padBottom;
    const maxVal = Math.max(1, cumData[cumData.length - 1].total);
    const stepX = (W - padX * 2) / (cumData.length - 1);

    const pts = cumData.map((d, i) => ({
      ...d,
      x: Math.round(padX + i * stepX),
      y: Math.round(H - padBottom - (d.total / maxVal) * plotH)
    }));

    const gridLines = [0.25, 0.5, 0.75, 1]
      .map((frac) => {
        const y = Math.round(H - padBottom - frac * plotH);
        return `<line x1="${padX - 6}" y1="${y}" x2="${W - padX + 6}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 4" stroke-width="1"></line>`;
      })
      .join("");

    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padBottom} L ${pts[0].x} ${H - padBottom} Z`;

    const dots = pts
      .map(
        (p) => `
        <g class="cum-point" data-year="${p.year}" data-total="${p.total}" data-yearly="${p.yearly}">
          <circle class="area-dot" cx="${p.x}" cy="${p.y}" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"></circle>
          <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="var(--ink-secondary)" font-family="var(--font-mono)" font-size="10.5" font-weight="600">${p.total}</text>
          <text x="${p.x}" y="${H - 7}" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-mono)" font-size="10.5">${p.year}</text>
        </g>
      `
      )
      .join("");

    return `
      <svg class="area-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cumulative citations over time">
        <defs>
          <linearGradient id="cumAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28" />
            <stop offset="100%" stop-color="var(--accent-2)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaPath}" fill="url(#cumAreaGrad)"></path>
        <path class="area-line-anim" d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>
        ${dots}
      </svg>
    `;
  }

  function renderScholarDashboard(hostEl, pubData, profile, options = {}) {
    if (!hostEl) return;
    const metrics = pubData.scholarMetrics || {};
    const pubs = pubData.publications || [];
    const scholarUrl = getScholarUrl(profile);
    const yearly = metrics.citationsPerYear || [];
    const sinceYear = metrics.sinceYear || 2021;
    const Icons = window.Icons || {};

    const jCount = pubs.filter((p) => p.type === "journal").length;
    const cCount = pubs.filter((p) => p.type === "conference").length;
    const pCount = pubs.filter((p) => p.type === "preprint").length;
    const totalCount = pubs.length || 1;
    const maxYearCite = Math.max(1, ...yearly.map((d) => d.citations || 0));

    const barsHtml = yearly
      .map((item, idx) => {
        const pct = Math.max(10, Math.round((item.citations / maxYearCite) * 100));
        const prev = idx > 0 ? yearly[idx - 1].citations : 0;
        const growth = prev > 0 ? `+${Math.round(((item.citations - prev) / prev) * 100)}% YoY` : "Start";
        return `
          <button
            type="button"
            class="bar-col"
            data-year="${item.year}"
            data-cites="${item.citations}"
            data-growth="${growth}"
            title="${item.year}: ${item.citations} citations (${growth})${options.onYearClick ? " (click to filter)" : ""}"
          >
            <span class="bar-val">${item.citations}</span>
            <div class="bar-track">
              <div class="bar-fill" data-target-height="${pct}%"></div>
            </div>
            <span class="bar-year">${item.year}</span>
          </button>
        `;
      })
      .join("");

    const orcidUrl = (profile && profile.links && profile.links.orcidUrl) || "https://orcid.org/0000-0003-4580-3133";
    const actionButtons = options.showExtendedActions
      ? `
        <a class="btn btn-primary btn-sm" href="${escapeHtml(scholarUrl)}" target="_blank" rel="noopener">Google Scholar &#8599;</a>
        <a class="btn btn-secondary btn-sm" href="${escapeHtml(orcidUrl)}" target="_blank" rel="noopener">ORCID &#8599;</a>
        <button class="btn btn-secondary btn-sm" type="button" id="orcidFetchBtn">Check ORCID</button>
        <button class="btn btn-secondary btn-sm" type="button" id="exportBibBtn">Export .bib</button>
      `
      : `
        <a class="btn btn-primary btn-sm" href="${escapeHtml(scholarUrl)}" target="_blank" rel="noopener">Google Scholar &#8599;</a>
        <a class="btn btn-secondary btn-sm" href="/publications/">All ${pubs.length} Papers &rarr;</a>
      `;

    hostEl.innerHTML = `
      <div class="scholar-dashboard">
        <div class="scholar-dash-top">
          <div>
            <span class="section-eyebrow">Google Scholar Live Metrics</span>
            <h2 style="margin:0; font-size:1.32rem;">Citations, h-index &amp; Annual Growth</h2>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <div class="period-toggle" role="group" aria-label="Metric period">
              <button type="button" class="period-btn active" data-period="all">All Time</button>
              <button type="button" class="period-btn" data-period="recent">Since ${sinceYear}</button>
            </div>
            ${actionButtons}
          </div>
        </div>

        <div class="scholar-dash-grid">
          <div>
            <div class="kpi-grid">
              <div class="kpi-card">
                <div class="kpi-label"><span>Total Citations</span><span class="kpi-icon">${Icons.trend || ""}</span></div>
                <div class="kpi-value" data-kpi="citations">0</div>
                <div class="kpi-sub" data-kpi-sub="citations">Verified via Google Scholar</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label"><span>h-index</span><span class="kpi-icon">${Icons.layers || ""}</span></div>
                <div class="kpi-value" data-kpi="hIndex">0</div>
                <div class="kpi-sub">Google Scholar h-index</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label"><span>i10-index</span><span class="kpi-icon">${Icons.award || ""}</span></div>
                <div class="kpi-value" data-kpi="i10Index">0</div>
                <div class="kpi-sub">Papers with &ge;10 citations</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label"><span>Indexed Papers</span><span class="kpi-icon">${Icons.file || ""}</span></div>
                <div class="kpi-value" data-kpi="totalPubs">0</div>
                <div class="kpi-sub">${jCount} Journals · ${cCount} Conf · ${pCount} Preprint</div>
              </div>
            </div>

            <div class="breakdown-bar" title="Click a category to filter">
              <div class="breakdown-seg seg-journal" style="width:${(jCount / totalCount) * 100}%;" data-cat-jump="journal"></div>
              <div class="breakdown-seg seg-conference" style="width:${(cCount / totalCount) * 100}%;" data-cat-jump="conference"></div>
              <div class="breakdown-seg seg-preprint" style="width:${(pCount / totalCount) * 100}%;" data-cat-jump="preprint"></div>
            </div>
            <div class="breakdown-legend">
              <button type="button" class="legend-item" data-cat-jump="journal">
                <span class="legend-dot" style="background:var(--journal-ink);"></span>
                Journal Articles (<strong>${jCount}</strong>)
              </button>
              <button type="button" class="legend-item" data-cat-jump="conference">
                <span class="legend-dot" style="background:var(--conference-ink);"></span>
                Conference Papers (<strong>${cCount}</strong>)
              </button>
              <button type="button" class="legend-item" data-cat-jump="preprint">
                <span class="legend-dot" style="background:var(--preprint-ink);"></span>
                Preprints (<strong>${pCount}</strong>)
              </button>
            </div>
          </div>

          <div class="chart-panel">
            <div class="chart-header">
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                <span class="chart-title">Citation Growth</span>
                <div class="period-toggle" role="group" aria-label="Chart view">
                  <button type="button" class="period-btn active" data-chart-mode="bars">Yearly</button>
                  <button type="button" class="period-btn" data-chart-mode="curve">Cumulative</button>
                </div>
              </div>
              <span class="chart-tooltip-readout" id="chartReadout">
                ${yearly.length ? `Peak: ${maxYearCite} (${yearly[yearly.length - 1].year})` : "Google Scholar"}
              </span>
            </div>

            <div class="bar-chart" id="citationsBarChart">${barsHtml}</div>
            <div class="area-chart-wrap" id="citationsCurveChart">${buildCumulativeSvg(yearly)}</div>

            <div class="sync-note" id="syncStatusText">
              ${escapeHtml(pubData.source || "Google Scholar")} · Synced ${escapeHtml(pubData.lastSynced || "")}${options.onYearClick ? " · Click any year bar to filter" : ""}
            </div>
          </div>
        </div>
      </div>
    `;

    function applyPeriod(period) {
      const isRecent = period === "recent";
      const cites = isRecent ? (metrics.citationsRecent ?? metrics.citations) : metrics.citations;
      const h = isRecent ? (metrics.hIndexRecent ?? metrics.hIndex) : metrics.hIndex;
      const i10 = isRecent ? (metrics.i10IndexRecent ?? metrics.i10Index) : metrics.i10Index;

      window.animateCount(hostEl.querySelector('[data-kpi="citations"]'), cites ?? 0);
      window.animateCount(hostEl.querySelector('[data-kpi="hIndex"]'), h ?? 0);
      window.animateCount(hostEl.querySelector('[data-kpi="i10Index"]'), i10 ?? 0);
      window.animateCount(hostEl.querySelector('[data-kpi="totalPubs"]'), pubs.length);

      const subLabel = isRecent ? `Since ${sinceYear} (Google Scholar)` : "All-time (Google Scholar)";
      const subEl = hostEl.querySelector('[data-kpi-sub="citations"]');
      if (subEl) subEl.textContent = subLabel;
    }

    applyPeriod("all");

    requestAnimationFrame(() => {
      hostEl.querySelectorAll(".bar-fill").forEach((bar) => {
        bar.style.height = bar.getAttribute("data-target-height");
      });
    });

    if (window.bindSpotlightCards) window.bindSpotlightCards(hostEl);

    hostEl.querySelectorAll("[data-period]").forEach((btn) => {
      btn.addEventListener("click", () => {
        hostEl.querySelectorAll("[data-period]").forEach((b) => b.classList.toggle("active", b === btn));
        applyPeriod(btn.getAttribute("data-period"));
      });
    });

    const barEl = hostEl.querySelector("#citationsBarChart");
    const curveEl = hostEl.querySelector("#citationsCurveChart");
    const readout = hostEl.querySelector("#chartReadout");

    hostEl.querySelectorAll("[data-chart-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-chart-mode");
        hostEl.querySelectorAll("[data-chart-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        barEl.classList.toggle("hidden", mode === "curve");
        curveEl.classList.toggle("active", mode === "curve");
        if (mode === "curve") {
          const line = curveEl.querySelector(".area-line-anim");
          if (line) {
            line.style.animation = "none";
            line.getBoundingClientRect();
            line.style.animation = "";
          }
        }
        if (readout && yearly.length) {
          readout.textContent =
            mode === "curve"
              ? `Cumulative: ${yearly.reduce((s, d) => s + d.citations, 0)} (2021-2026)`
              : `Peak: ${maxYearCite} (${yearly[yearly.length - 1].year})`;
        }
      });
    });

    hostEl.querySelectorAll(".bar-col").forEach((col) => {
      col.addEventListener("mouseenter", () => {
        if (readout) {
          readout.textContent = `${col.dataset.year}: ${col.dataset.cites} citations (${col.dataset.growth})`;
        }
      });
      col.addEventListener("click", () => {
        if (options.onYearClick) {
          const clickedYear = col.dataset.year;
          const alreadyActive = col.classList.contains("active");
          hostEl.querySelectorAll(".bar-col").forEach((c) => c.classList.remove("active"));
          if (alreadyActive) {
            options.onYearClick("all");
          } else {
            col.classList.add("active");
            options.onYearClick(clickedYear);
          }
        } else {
          window.location.href = `/publications/?year=${encodeURIComponent(col.dataset.year)}`;
        }
      });
    });

    hostEl.querySelectorAll(".cum-point").forEach((pt) => {
      pt.addEventListener("mouseenter", () => {
        if (readout) {
          readout.textContent = `${pt.dataset.year}: ${pt.dataset.total} total (+${pt.dataset.yearly} that year)`;
        }
      });
    });

    hostEl.querySelectorAll("[data-cat-jump]").forEach((el) => {
      el.addEventListener("click", () => {
        const cat = el.getAttribute("data-cat-jump");
        if (options.onCategoryClick) {
          options.onCategoryClick(cat);
        } else {
          window.location.href = `/publications/?type=${encodeURIComponent(cat)}`;
        }
      });
    });
  }

  function renderPublicationCard(pub, indexLabel) {
    const links = pub.links || {};
    const actions = [];

    if (pub.abstract) {
      actions.push(
        `<button class="pub-link-btn" type="button" data-abstract-toggle="${escapeHtml(pub.id)}">Abstract &#9662;</button>`
      );
    }
    if (links.scholar) {
      actions.push(
        `<a class="pub-link-btn" href="${escapeHtml(links.scholar)}" target="_blank" rel="noopener">Google Scholar &#8599;</a>`
      );
    }
    if (links.doi) {
      actions.push(
        `<a class="pub-link-btn" href="${escapeHtml(links.doi)}" target="_blank" rel="noopener">DOI &#8599;</a>`
      );
    }
    if (links.pdf) {
      actions.push(
        `<a class="pub-link-btn" href="${escapeHtml(links.pdf)}" target="_blank" rel="noopener">PDF &#8599;</a>`
      );
    }
    if (links.code) {
      actions.push(
        `<a class="pub-link-btn" href="${escapeHtml(links.code)}" target="_blank" rel="noopener">Code &#8599;</a>`
      );
    }
    if (pub.bibtex) {
      actions.push(
        `<button class="pub-link-btn" type="button" data-bibtex-id="${escapeHtml(pub.id)}">Cite</button>`
      );
    }

    const cites = Number(pub.citations || 0);
    const citationPill =
      cites > 0
        ? `<span class="cite-pill ${cites >= 20 ? "hot" : ""}">${cites} citation${cites === 1 ? "" : "s"}</span>`
        : "";

    const extraBadge = pub.badge
      ? `<span class="badge-type badge-highlight">${escapeHtml(pub.badge)}</span>`
      : "";

    const titleHtml = links.scholar
      ? `<a href="${escapeHtml(links.scholar)}" target="_blank" rel="noopener">${escapeHtml(pub.title)}</a>`
      : escapeHtml(pub.title);

    const figureHtml = pub.image
      ? `
        <button
          type="button"
          class="pub-thumb-btn"
          data-zoom-id="${escapeHtml(pub.id)}"
          aria-label="Inspect figure for ${escapeHtml(pub.title)}"
          title="Click to inspect full-resolution figure"
        >
          <img class="pub-thumb-img" src="${escapeHtml(pub.image)}" alt="Representative figure for ${escapeHtml(pub.title)}" loading="lazy" />
          <span class="pub-thumb-zoom">Zoom &#8599;</span>
        </button>
      `
      : "";

    return `
      <article class="pub-card ${pub.image ? "has-figure" : ""}">
        <div class="pub-index">${escapeHtml(indexLabel)}</div>
        <div>
          <div class="pub-meta-top">
            ${typeBadgeHtml(pub.type)}
            ${extraBadge}
            <span class="pub-year">${escapeHtml(pub.year || "N/A")}</span>
            ${citationPill}
          </div>
          <h3 class="pub-title">${titleHtml}</h3>
          <p class="pub-authors">${highlightAuthor(pub.authors)}</p>
          <p class="pub-venue">${escapeHtml(pub.venue || "")}</p>
          ${pub.abstract ? `<div class="pub-abstract-box" id="abs-${escapeHtml(pub.id)}">${escapeHtml(pub.abstract)}</div>` : ""}
          <div class="pub-actions">${actions.join("")}</div>
        </div>
        ${figureHtml}
      </article>
    `;
  }

  function attachPublicationInteractions(container, publications) {
    const byId = new Map(publications.map((p) => [p.id, p]));

    container.querySelectorAll("[data-abstract-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-abstract-toggle");
        const box = document.getElementById(`abs-${id}`);
        if (!box) return;
        const isOpen = box.classList.toggle("open");
        btn.innerHTML = isOpen ? "Hide Abstract &#9652;" : "Abstract &#9662;";
      });
    });

    container.querySelectorAll("[data-zoom-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pub = byId.get(btn.getAttribute("data-zoom-id"));
        if (!pub || !pub.image) return;
        const paperHref = (pub.links && (pub.links.doi || pub.links.scholar)) || "";
        window.openModal(
          pub.title,
          `
            <div class="lightbox-frame">
              <img class="lightbox-img" src="${escapeHtml(pub.image)}" alt="${escapeHtml(pub.title)}" />
            </div>
            ${pub.imageCaption ? `<p style="margin:0 0 16px; font-size:0.87rem; color:var(--ink-secondary); line-height:1.55;">${escapeHtml(pub.imageCaption)}</p>` : ""}
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
              <span style="font-size:0.82rem; color:var(--ink-muted); font-style:italic;">${escapeHtml(pub.venue || "")} (${escapeHtml(pub.year || "")})</span>
              <div style="display:flex; gap:8px;">
                ${paperHref ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(paperHref)}" target="_blank" rel="noopener">Open Paper &#8599;</a>` : ""}
                <button class="btn btn-secondary btn-sm" type="button" onclick="window.closeModal()">Close</button>
              </div>
            </div>
          `
        );
      });
    });

    container.querySelectorAll("[data-bibtex-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pub = byId.get(btn.getAttribute("data-bibtex-id"));
        if (!pub) return;
        const bibText = pub.bibtex || "";
        const apaText = formatApaCitation(pub);
        let activeCiteText = bibText;

        window.openModal(
          "Cite Publication",
          `
            <div class="period-toggle" style="margin-bottom:14px;" id="citeFormatToggle">
              <button type="button" class="period-btn active" data-cite-fmt="bibtex">BibTeX</button>
              <button type="button" class="period-btn" data-cite-fmt="apa">APA</button>
            </div>
            <pre class="modal-pre" id="citeOutputBox">${escapeHtml(bibText)}</pre>
            <div style="display:flex; justify-content:flex-end; gap:10px;">
              <button class="btn btn-secondary btn-sm" type="button" onclick="window.closeModal()">Close</button>
              <button class="btn btn-primary btn-sm" type="button" id="copyCiteBtn">Copy Citation</button>
            </div>
          `
        );

        const outBox = document.getElementById("citeOutputBox");
        document.querySelectorAll("#citeFormatToggle [data-cite-fmt]").forEach((tBtn) => {
          tBtn.addEventListener("click", () => {
            const fmt = tBtn.getAttribute("data-cite-fmt");
            document.querySelectorAll("#citeFormatToggle [data-cite-fmt]").forEach((b) =>
              b.classList.toggle("active", b === tBtn)
            );
            activeCiteText = fmt === "apa" ? apaText : bibText;
            outBox.textContent = activeCiteText;
          });
        });

        const copyBtn = document.getElementById("copyCiteBtn");
        if (copyBtn) {
          copyBtn.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(activeCiteText);
              window.showToast("Citation copied to clipboard");
            } catch {
              window.showToast("Select and copy the citation text above");
            }
          });
        }
      });
    });
  }

  return {
    TOPICS,
    matchesTopic,
    countByTopic,
    escapeHtml,
    highlightAuthor,
    getScholarUrl,
    loadProfile,
    loadPublications,
    typeBadgeHtml,
    renderScholarDashboard,
    renderPublicationCard,
    attachBibtexHandlers: attachPublicationInteractions
  };
})();
