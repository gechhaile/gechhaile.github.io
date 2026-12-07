/* Interactive Publications Engine:
   - Live Google Scholar Dashboard + Clickable Citations-per-Year Chart
   - Separated Journal Articles / Conference Papers / Preprints
   - Topic pills, Search ('/' shortcut), Year filter, Sort (Year / Most Cited / Title)
   - Expandable Abstracts, BibTeX Modal, Bulk .bib Export, Live ORCID Check
*/
(function () {
  let allPublications = [];
  let profileData = null;
  let pubFileData = null;

  let activeCategory = "all";
  let activeTopic = "all";
  let searchQuery = "";
  let selectedYear = "all";
  let sortMode = "year";

  const GROUPS = [
    { key: "journal", title: "Peer-Reviewed Journal Articles", prefix: "J" },
    { key: "conference", title: "Peer-Reviewed Conference Proceedings", prefix: "C" },
    { key: "preprint", title: "Manuscripts Under Review & Preprints", prefix: "P" }
  ];

  function sortPublications(list) {
    const copy = [...list];
    if (sortMode === "citations") {
      return copy.sort((a, b) => (Number(b.citations) || 0) - (Number(a.citations) || 0) || (Number(b.year) || 0) - (Number(a.year) || 0));
    }
    if (sortMode === "title") {
      return copy.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }
    return copy.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || (Number(b.citations) || 0) - (Number(a.citations) || 0));
  }

  function updateCounts() {
    const map = {
      all: allPublications.length,
      journal: allPublications.filter((p) => p.type === "journal").length,
      conference: allPublications.filter((p) => p.type === "conference").length,
      preprint: allPublications.filter((p) => p.type === "preprint").length
    };
    Object.entries(map).forEach(([key, val]) => {
      const el = document.getElementById(`count-${key}`);
      if (el) el.textContent = String(val);
    });
  }

  function populateYearFilter() {
    const select = document.getElementById("yearFilter");
    if (!select) return;
    const years = Array.from(new Set(allPublications.map((p) => p.year).filter(Boolean))).sort((a, b) => Number(b) - Number(a));
    select.innerHTML =
      '<option value="all">All Years</option>' +
      years.map((y) => `<option value="${y}">${y}</option>`).join("");
    select.value = selectedYear;
  }

  function matchesFilters(pub) {
    if (activeCategory !== "all" && pub.type !== activeCategory) return false;
    if (selectedYear !== "all" && String(pub.year) !== String(selectedYear)) return false;

    if (activeTopic !== "all" && !window.SiteData.matchesTopic(pub, activeTopic)) {
      return false;
    }

    const hay = `${pub.title} ${pub.authors} ${pub.venue} ${pub.year} ${pub.badge || ""} ${pub.abstract || ""}`.toLowerCase();

    if (searchQuery && !hay.includes(searchQuery.toLowerCase())) return false;
    return true;
  }

  function getFilteredPublications() {
    return sortPublications(allPublications.filter(matchesFilters));
  }

  function setCategory(cat) {
    activeCategory = cat;
    document.querySelectorAll(".filter-tab").forEach((t) =>
      t.classList.toggle("active", t.getAttribute("data-category") === cat)
    );
    renderPublications();
  }

  function renderTopicPills() {
    const host = document.getElementById("topicBar");
    if (!host) return;
    const topics = window.SiteData.TOPICS || [];
    host.innerHTML =
      '<span style="font-size:0.78rem; color:var(--ink-muted); font-family:var(--font-mono); text-transform:uppercase; letter-spacing:0.05em;">Topic:</span>' +
      topics
        .map((t) => {
          const cnt = t.key === "all" ? allPublications.length : window.SiteData.countByTopic(allPublications, t.key);
          return `<button type="button" class="topic-pill ${t.key === activeTopic ? "active" : ""}" data-topic="${t.key}">${t.label} <span style="opacity:0.72; font-family:var(--font-mono); font-size:0.72rem;">(${cnt})</span></button>`;
        })
        .join("");

    host.querySelectorAll(".topic-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTopic = btn.getAttribute("data-topic");
        host.querySelectorAll(".topic-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderPublications();
      });
    });
  }

  function renderPublications() {
    const container = document.getElementById("publicationsContainer");
    if (!container) return;

    const filtered = getFilteredPublications();

    const summaryEl = document.getElementById("filterSummary");
    if (summaryEl) {
      summaryEl.textContent = `Showing ${filtered.length} of ${allPublications.length} publications`;
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="card" style="text-align:center; padding:42px 24px;">
          <h3>No publications match your filter</h3>
          <p style="color:var(--ink-muted); margin-bottom:16px;">Try clearing the search query, year, or topic filter.</p>
          <button class="btn btn-secondary btn-sm" type="button" id="resetFiltersBtn">Reset All Filters</button>
        </div>
      `;
      document.getElementById("resetFiltersBtn").addEventListener("click", () => {
        activeCategory = "all";
        activeTopic = "all";
        searchQuery = "";
        selectedYear = "all";
        document.getElementById("pubSearch").value = "";
        document.getElementById("yearFilter").value = "all";
        document.querySelectorAll(".bar-col").forEach((c) => c.classList.remove("active"));
        renderTopicPills();
        setCategory("all");
      });
      return;
    }

    const groupsToRender =
      activeCategory === "all"
        ? GROUPS
        : GROUPS.filter((g) => g.key === activeCategory);

    let html = "";
    for (const group of groupsToRender) {
      const items = filtered.filter((p) => p.type === group.key);
      if (items.length === 0) continue;

      const groupCitations = items.reduce((sum, p) => sum + (Number(p.citations) || 0), 0);
      const cardsHtml = items
        .map((pub, idx) => window.SiteData.renderPublicationCard(pub, `${group.prefix}${items.length - idx}`))
        .join("");

      html += `
        <section class="pub-group" id="section-${group.key}">
          <div class="pub-group-header">
            <div style="display:flex; align-items:center; gap:10px;">
              <h2>${group.title}</h2>
              <span class="chip">${items.length}</span>
            </div>
            ${groupCitations > 0 ? `<span class="cite-pill">${groupCitations} total citations</span>` : ""}
          </div>
          <div class="pub-list">${cardsHtml}</div>
        </section>
      `;
    }

    container.innerHTML = html;
    window.SiteData.attachBibtexHandlers(container, allPublications);
  }

  function exportFilteredBibtex() {
    const filtered = getFilteredPublications();
    const bib = filtered.map((p) => p.bibtex).filter(Boolean).join("\n\n");
    if (!bib) {
      window.showToast("No BibTeX entries to export");
      return;
    }
    const blob = new Blob([bib + "\n"], { type: "application/x-bibtex" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Getamesay_Haile_Dagnaw_Publications.bib";
    a.click();
    URL.revokeObjectURL(url);
    window.showToast(`Exported ${filtered.length} BibTeX entries`);
  }

  function mapOrcidWorkType(workType) {
    const t = String(workType || "").toLowerCase();
    if (t.includes("conference") || t.includes("proceeding")) return "conference";
    if (t.includes("preprint") || t.includes("working")) return "preprint";
    return "journal";
  }

  async function fetchLiveFromOrcid() {
    const btn = document.getElementById("orcidFetchBtn");
    const orcid = profileData && profileData.links && profileData.links.orcid;
    if (!orcid) return;

    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Checking ORCID...";

    try {
      const res = await fetch(`https://pub.orcid.org/v3.0/${encodeURIComponent(orcid)}/works`, {
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const groups = data.group || [];
      const existingTitles = new Set(allPublications.map((p) => p.title.toLowerCase().trim()));
      let addedCount = 0;

      groups.forEach((g, idx) => {
        const summary = g["work-summary"] && g["work-summary"][0];
        if (!summary) return;
        const title = summary.title && summary.title.title && summary.title.title.value;
        if (!title) return;
        if (existingTitles.has(title.toLowerCase().trim())) return;

        const yearVal = summary["publication-date"] && summary["publication-date"].year && summary["publication-date"].year.value;
        const venueVal = summary["journal-title"] && summary["journal-title"].value;
        const externalIds = (summary["external-ids"] && summary["external-ids"]["external-id"]) || [];
        const doiObj = externalIds.find((e) => e["external-id-type"] === "doi");
        const doiUrl = doiObj ? `https://doi.org/${doiObj["external-id-value"]}` : "";
        const type = mapOrcidWorkType(summary.type);

        allPublications.push({
          id: `orcid-${idx}-${Date.now()}`,
          type,
          year: yearVal ? Number(yearVal) : null,
          title,
          authors: "Getamesay Haile Dagnaw, et al.",
          venue: venueVal || "Peer-Reviewed Publication",
          citations: 0,
          links: { doi: doiUrl, scholar: `https://scholar.google.com/scholar?q=${encodeURIComponent(title)}` },
          bibtex: `@article{dagnaw${yearVal || "2025"}_${idx},\n  title={${title}},\n  author={Dagnaw, Getamesay Haile},\n  year={${yearVal || ""}}\n}`
        });
        existingTitles.add(title.toLowerCase().trim());
        addedCount++;
      });

      updateCounts();
      populateYearFilter();
      renderPublications();
      window.showToast(
        addedCount > 0 ? `Merged ${addedCount} additional ORCID entries` : `ORCID verified (${groups.length} records), all up to date`
      );
    } catch {
      window.showToast("Could not reach ORCID API right now");
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  async function init() {
    try {
      const [profile, pubData] = await Promise.all([
        window.SiteData.loadProfile(),
        window.SiteData.loadPublications()
      ]);
      profileData = profile;
      pubFileData = pubData;
      allPublications = pubData.publications || [];

      const dashHost = document.getElementById("scholarDashboardHost");
      window.SiteData.renderScholarDashboard(dashHost, pubData, profile, {
        showExtendedActions: true,
        onYearClick: (yr) => {
          selectedYear = yr;
          document.getElementById("yearFilter").value = yr;
          renderPublications();
          window.showToast(yr === "all" ? "Showing all years" : `Filtered publications from ${yr}`);
        },
        onCategoryClick: (cat) => {
          setCategory(cat);
          document.getElementById("publicationsContainer").scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });

      // Read URL params (?q=, ?type=, ?year=, ?topic=)
      const params = new URLSearchParams(window.location.search);
      if (params.get("q")) {
        searchQuery = params.get("q");
        document.getElementById("pubSearch").value = searchQuery;
      }
      if (params.get("topic") && (window.SiteData.TOPICS || []).some((t) => t.key === params.get("topic"))) {
        activeTopic = params.get("topic");
      }
      if (params.get("type") && ["journal", "conference", "preprint"].includes(params.get("type"))) {
        activeCategory = params.get("type");
      }
      if (params.get("year")) {
        selectedYear = params.get("year");
      }

      updateCounts();
      populateYearFilter();
      renderTopicPills();
      setCategory(activeCategory);

      document.querySelectorAll(".filter-tab").forEach((tab) => {
        tab.addEventListener("click", () => setCategory(tab.getAttribute("data-category")));
      });

      document.getElementById("pubSearch").addEventListener("input", (e) => {
        searchQuery = e.target.value.trim();
        renderPublications();
      });

      document.getElementById("yearFilter").addEventListener("change", (e) => {
        selectedYear = e.target.value;
        document.querySelectorAll(".bar-col").forEach((c) =>
          c.classList.toggle("active", c.dataset.year === selectedYear)
        );
        renderPublications();
      });

      document.getElementById("sortSelect").addEventListener("change", (e) => {
        sortMode = e.target.value;
        renderPublications();
      });

      // Keyboard shortcut: '/' focuses search
      document.addEventListener("keydown", (e) => {
        if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
          e.preventDefault();
          document.getElementById("pubSearch").focus();
        }
      });

      const orcidBtn = document.getElementById("orcidFetchBtn");
      if (orcidBtn) orcidBtn.addEventListener("click", fetchLiveFromOrcid);
      const exportBtn = document.getElementById("exportBibBtn");
      if (exportBtn) exportBtn.addEventListener("click", exportFilteredBibtex);
    } catch (err) {
      const container = document.getElementById("publicationsContainer");
      if (container) {
        container.innerHTML = `<div class="card"><p>Unable to load publications. Serve locally via <code>python3 -m http.server</code>.</p></div>`;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
