/* Interactive CV Page: Live PDF Viewer, Local Replacement Previewer & Tabbed Academic Dossier */
(function () {
  async function checkPdfExists(url) {
    try {
      const res = await fetch(url, { method: "HEAD", cache: "no-cache" });
      return res.ok;
    } catch {
      return false;
    }
  }

  function renderPdfViewer(shell, pdfUrl, fileLabel) {
    shell.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 18px; background:var(--surface-subtle); border-bottom:1px solid var(--border); font-size:0.84rem; color:var(--ink-secondary); flex-wrap:wrap; gap:10px;">
        <span>Viewing PDF: <strong>${window.SiteData.escapeHtml(fileLabel)}</strong></span>
        <a href="${pdfUrl}" target="_blank" rel="noopener" style="font-weight:600;">Open Fullscreen &#8599;</a>
      </div>
      <iframe class="cv-iframe" src="${pdfUrl}#view=FitH" title="Curriculum Vitae PDF"></iframe>
    `;
  }

  function renderUploadPlaceholder(shell, expectedPath) {
    shell.innerHTML = `
      <div class="cv-placeholder">
        <h3>Ready for Your CV PDF</h3>
        <p style="max-width:52ch; margin:8px auto 18px; color:var(--ink-secondary);">
          Place your PDF file at <span class="code-pill">${window.SiteData.escapeHtml(expectedPath)}</span>
          to display it automatically here, or click <strong>Test Another PDF</strong> above to preview any local PDF right now.
        </p>
      </div>
    `;
  }

  function renderAcademicSummary(profile) {
    const esc = window.SiteData.escapeHtml;

    const eduHost = document.getElementById("cvEducation");
    if (eduHost) {
      eduHost.innerHTML = (profile.education || [])
        .map(
          (ed) => `
          <div class="timeline-item">
            <div class="timeline-period">${esc(ed.period)}</div>
            <div class="timeline-title">${esc(ed.degree)}</div>
            <div class="timeline-org">${esc(ed.institution)} · ${esc(ed.location)}</div>
            <p class="timeline-desc">${esc(ed.details)}</p>
          </div>
        `
        )
        .join("");
    }

    const appHost = document.getElementById("cvAppointments");
    if (appHost) {
      appHost.innerHTML = (profile.appointments || [])
        .map(
          (ap) => `
          <div class="timeline-item">
            <div class="timeline-period">${esc(ap.period)}</div>
            <div class="timeline-title">${esc(ap.title)}</div>
            <div class="timeline-org">${esc(ap.organization)} · ${esc(ap.location)}</div>
            <p class="timeline-desc">${esc(ap.summary)}</p>
          </div>
        `
        )
        .join("");
    }

    const teachHost = document.getElementById("cvTeachingQuals");
    if (teachHost) {
      teachHost.innerHTML = (profile.teachingQualifications || [])
        .map(
          (q) => `
          <div class="timeline-item">
            <div class="timeline-period">${esc(q.year)}</div>
            <div class="timeline-title">${esc(q.title)}</div>
            <div class="timeline-org">${esc(q.issuer)}</div>
          </div>
        `
        )
        .join("");
    }

    const grantsHost = document.getElementById("cvGrants");
    if (grantsHost) {
      grantsHost.innerHTML = (profile.grants || [])
        .map(
          (g) => `
          <div class="timeline-item">
            <div class="timeline-period">${esc(g.period)}</div>
            <div class="timeline-title">${esc(g.title)}</div>
            <div class="timeline-org">${esc(g.organization)}</div>
          </div>
        `
        )
        .join("");
    }

    const serviceHost = document.getElementById("cvService");
    if (serviceHost) {
      serviceHost.innerHTML = (profile.service || [])
        .map(
          (s) => `
          <div class="timeline-item">
            <div class="timeline-title">${esc(s.role)}</div>
            <p class="timeline-desc">${esc(s.details)}</p>
          </div>
        `
        )
        .join("");
    }

    const skillsHost = document.getElementById("cvSkills");
    if (skillsHost) {
      skillsHost.innerHTML = Object.entries(profile.skills || {})
        .map(
          ([cat, items]) => `
          <div class="card" style="background:var(--surface-subtle);">
            <h3>${esc(cat)}</h3>
            <div class="tag-row" style="margin-top:12px;">
              ${items.map((item) => `<span class="chip">${esc(item)}</span>`).join("")}
            </div>
          </div>
        `
        )
        .join("");
    }

    const refHost = document.getElementById("cvReferees");
    if (refHost) {
      refHost.innerHTML = (profile.referees || [])
        .map(
          (r) => `
          <div class="card" style="background:var(--surface-subtle);">
            <div class="section-eyebrow">${esc(r.role)}</div>
            <h3 style="margin-bottom:6px;">${esc(r.name)}</h3>
            <p style="font-size:0.86rem; color:var(--ink-secondary); margin:0 0 10px;">${esc(r.affiliation)}</p>
            <a href="mailto:${esc(r.email)}" style="font-family:var(--font-mono); font-size:0.8rem;">${esc(r.email)}</a>
          </div>
        `
        )
        .join("");
    }
  }

  function initTabs() {
    const keys = ["edu-exp", "teaching", "grants-service", "skills", "referees"];
    document.querySelectorAll("#cvTabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll("#cvTabs .tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        keys.forEach((k) => {
          const panel = document.getElementById(`cv-panel-${k}`);
          if (panel) panel.classList.toggle("active", k === target);
        });
      });
    });
  }

  async function init() {
    const profile = await window.SiteData.loadProfile();
    const pdfPath = profile.cvPdfPath || "assets/cv/Getamesay_Haile_Dagnaw_CV.pdf";

    const dlBtn = document.getElementById("downloadCvBtn");
    const openBtn = document.getElementById("openCvBtn");
    const statusBadge = document.getElementById("cvStatusText");
    const viewerShell = document.getElementById("cvViewerShell");

    const exists = await checkPdfExists(pdfPath);
    if (exists) {
      dlBtn.href = pdfPath;
      openBtn.href = pdfPath;
      if (statusBadge) {
        statusBadge.textContent = "Academic CV (PDF) ready for viewing and download.";
      }
      renderPdfViewer(viewerShell, pdfPath, "Getamesay_Haile_Dagnaw_CV.pdf");
    } else {
      if (statusBadge) {
        statusBadge.textContent = "PDF unavailable.";
      }
      renderUploadPlaceholder(viewerShell, pdfPath);
    }

    renderAcademicSummary(profile);
    initTabs();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
