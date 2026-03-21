/* ─────────────────────────────────────────────────────────────
   NPS Dashboard — app.js
   Manav Rachna University | 2025 - 2026
   ───────────────────────────────────────────────────────────── */

"use strict";

// ── Global Chart Refs ────────────────────────────────────────
const CHARTS = {};

// ── Chart Global Defaults ─────────────────────────────────────
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = "#64748b";
Chart.defaults.plugins.tooltip.backgroundColor   = "#1e3a5f";
Chart.defaults.plugins.tooltip.titleColor        = "#ffffff";
Chart.defaults.plugins.tooltip.bodyColor         = "#cbd5e1";
Chart.defaults.plugins.tooltip.borderColor       = "rgba(37,99,235,0.4)";
Chart.defaults.plugins.tooltip.borderWidth       = 1;
Chart.defaults.plugins.tooltip.padding           = 12;
Chart.defaults.plugins.tooltip.cornerRadius      = 8;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding       = 18;

// ── View Config ──────────────────────────────────────────────
const VIEW_CONFIG = {
  overview:         { title: "Overall NPS Overview",              subtitle: "Manav Rachna University · 2025 vs 2026 Comparative Analysis" },
  "analysis-2025":  { title: "2025 NPS Analysis",                 subtitle: "School & Department breakdown for the year 2025" },
  "analysis-2026":  { title: "2026 NPS Analysis",                 subtitle: "School & Department breakdown for the year 2026" },
  insights:         { title: "AI Insights & Suggestions",         subtitle: "Live analysis powered by Google Gemini AI" },
  chat:             { title: "Ask AI About Your NPS Data",        subtitle: "Chat with Google Gemini — ask any question about the data" }
};

// ── DOM Ready ────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initSidbarToggle();
  initNavigation();
  initFilters();
  populateText();
  // Reveal KPI cards immediately so they have dimensions for animation
  animateEntrance();
  // Defer chart rendering until after CSS animations give canvases real dimensions
  setTimeout(renderAllCharts, 350);
});

// ── Sidebar Toggle ───────────────────────────────────────────
function initSidbarToggle() {
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebar = document.querySelector(".sidebar");
  
  // Load saved state from localStorage
  const isSidebarCollapsed = localStorage.getItem("sidebarCollapsed") === "true";
  if (isSidebarCollapsed) {
    sidebar.classList.add("collapsed");
  }
  
  sidebarToggle.addEventListener("click", () => {
    const isCollapsed = sidebar.classList.toggle("collapsed");
    localStorage.setItem("sidebarCollapsed", isCollapsed);
  });
}

// ── Navigation ───────────────────────────────────────────────
function initNavigation() {
  const navBtns = document.querySelectorAll(".sidebar-nav-item");
  const viewTitle    = document.getElementById("view-title");
  const viewSubtitle = document.getElementById("view-subtitle");

  navBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      // Deactivate all
      navBtns.forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));

      // Activate selected
      btn.classList.add("active");
      const viewId = "view-" + btn.dataset.view;
      const target = document.getElementById(viewId);
      if (target) {
        target.classList.add("active");
        // Re-trigger animations for newly visible items
        setTimeout(() => revealElements(target), 30);
        // Animate stat bars if analysis view
        if (btn.dataset.view === "analysis-2025") animateStatBars("2025");
        if (btn.dataset.view === "analysis-2026") animateStatBars("2026");
        if (btn.dataset.view === "insights") animateListItems();
      }

      // Update header
      const cfg = VIEW_CONFIG[btn.dataset.view];
      viewTitle.textContent    = cfg ? cfg.title : "";
      viewSubtitle.textContent = cfg ? cfg.subtitle : "";
    });
  });
}

// ── Filters ──────────────────────────────────────────────────
function initFilters() {
  const filterSchool = document.getElementById("filter-school");
  const filterDept = document.getElementById("filter-dept");
  const deptFilterContainer = document.getElementById("dept-filter-container");

  filterSchool.addEventListener("change", (e) => {
    const school = e.target.value;

    // Reset department filter when school changes
    if (filterDept) {
      filterDept.value = "all";
    }

    // Show department filter only for SOE
    if (school === "SOE") {
      deptFilterContainer.classList.remove("hide");
    } else {
      deptFilterContainer.classList.add("hide");
    }

    // Update KPI cards and charts based on selected school
    updateDashboardData(school, "all");
  });

  // Department filter listener (for SOE)
  if (filterDept) {
    filterDept.addEventListener("change", (e) => {
      const dept = e.target.value;
      const currentSchool = filterSchool.value;
      
      // Only update if SOE is selected
      if (currentSchool === "SOE") {
        updateDashboardData(currentSchool, dept);
      }
    });
  }
}

// ── Update Dashboard Data Based on School/Department Filters
function updateDashboardData(school, dept = "all") {
  if (school === "all") {
    // Show overall data across all schools
    updateKPICards(npsData.years["2026"].overall);
    renderSchoolNpsComparison();
    renderRespondentDoughnut();
    renderDeptNps();
  } else if (school === "SOE" && dept !== "all") {
    // Show data for selected department in SOE
    const deptData = npsData.years["2026"].departments_SOE[dept];
    if (deptData) {
      // For departments, we only have NPS data, not detailed student counts
      // Display NPS and approximate distribution
      const kpiData = {
        nps: deptData.nps,
        promoters: deptData.nps >= 0 ? 40 : 20,  // Approximation for visualization
        passives: 30,
        detractors: deptData.nps >= 0 ? 30 : 50
      };
      updateKPICards(kpiData);
      renderDeptComparisonFiltered(dept);
      renderRespondentDoughnutFiltered(kpiData);
    }
  } else {
    // Show data for selected school
    const schoolData = npsData.years["2026"].schools[school];
    if (schoolData) {
      // Calculate percentages for KPI cards
      const total = schoolData.promoters + schoolData.passives + schoolData.detractors;
      const kpiData = {
        promoters: (schoolData.promoters / total) * 100,
        passives: (schoolData.passives / total) * 100,
        detractors: (schoolData.detractors / total) * 100,
        nps: schoolData.nps
      };
      updateKPICards(kpiData);
      renderSchoolComparisonFiltered(school);
      renderRespondentDoughnutFiltered(kpiData);
      renderDeptNps();
    }
  }
}

// ── Populate Text Content ────────────────────────────────────
function populateText() {
  setText("ai-summary-text",   npsData.summary2025_2026);
  setText("ai-analysis-2025",  npsData.analysis2025);
  setText("ai-analysis-2026",  npsData.analysis2026);
  buildList("ai-insights-list",    npsData.insights,    "blue");
  buildList("ai-suggestions-list", npsData.suggestions, "violet");
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function buildList(id, items, dotColor) {
  const list = document.getElementById(id);
  if (!list) return;
  list.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="list-dot ${dotColor}"></span>${item}`;
    list.appendChild(li);
  });
}

// ── Entrance Animations ──────────────────────────────────────
function animateEntrance() {
  // KPI Cards
  const kpiCards = document.querySelectorAll(".kpi-card");
  kpiCards.forEach((card, i) => {
    setTimeout(() => {
      card.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s cubic-bezier(0.4,0,0.2,1) ${i * 0.1}s`;
      card.classList.add("animated");
    }, 200 + i * 120);
  });

  // Animate KPI progress bars after cards appear
  setTimeout(() => {
    animateBar("kpi-pro-bar", 25.96);
    animateBar("kpi-pas-bar", 28.18);
    animateBar("kpi-det-bar", 45.86);
    animateBar("kpi-nps-bar", 80); // visual fill for NPS card
    animateCounterNPS("kpi-nps", -19.90);
    animateCounter("kpi-promoters", 0, 25.96, "%");
    animateCounter("kpi-passives",  0, 28.18, "%");
    animateCounter("kpi-detractors",0, 45.86, "%");
  }, 700);

  // Reveal chart cards with stagger
  setTimeout(() => revealElements(document.getElementById("view-overview")), 400);
}

function revealElements(container) {
  if (!container) return;
  const cards = container.querySelectorAll(".chart-card, .insight-card");
  cards.forEach((card, i) => {
    card.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s cubic-bezier(0.4,0,0.2,1) ${i * 0.1}s`;
    setTimeout(() => card.classList.add("animated"), i * 80);
  });
}

function animateBar(id, pct) {
  const bar = document.getElementById(id);
  if (bar) {
    requestAnimationFrame(() => { bar.style.width = pct + "%"; });
  }
}

function animateStatBars(year) {
  if (year === "2025") {
    setTimeout(() => {
      animateBar("bar-2025-pro", 24.07);
      animateBar("bar-2025-pas", 28.36);
      animateBar("bar-2025-det", 47.57);
    }, 200);
  } else {
    setTimeout(() => {
      animateBar("bar-2026-pro", 25.96);
      animateBar("bar-2026-pas", 28.18);
      animateBar("bar-2026-det", 45.86);
    }, 200);
  }
}

function animateListItems() {
  document.querySelectorAll(".styled-list li").forEach((li, i) => {
    setTimeout(() => li.classList.add("animated"), 100 + i * 120);
  });
}

// ── Animated Counters ────────────────────────────────────────
function animateCounter(id, from, to, suffix = "", duration = 1200) {
  const el = document.getElementById(id);
  if (!el) return;
  const startTime = performance.now();
  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = easeOutCubic(progress);
    const value = from + (to - from) * eased;
    el.textContent = value.toFixed(2) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function animateCounterNPS(id, to, duration = 1400) {
  const el = document.getElementById(id);
  if (!el) return;
  const from = 0;
  const startTime = performance.now();
  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = easeOutCubic(progress);
    const value = from + (to - from) * eased;
    el.textContent = value.toFixed(2);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// ── Chart Rendering ──────────────────────────────────────────
function renderAllCharts() {
  renderSchoolNpsComparison();
  renderRespondentDoughnut();
  renderDeptNps();
  renderTrendLine();
  renderPromoterCount();
  renderSchoolOnly("chart-only-2025", "2025", "rgba(244,63,94,0.75)");
  renderSchoolOnly("chart-only-2026", "2026", "rgba(139,92,246,0.75)");
}

// ── Update KPI Cards ─────────────────────────────────────────
function updateKPICards(data) {
  const kpiNps = document.getElementById("kpi-nps");
  const kpiPromoters = document.getElementById("kpi-promoters");
  const kpiPassives = document.getElementById("kpi-passives");
  const kpiDetractors = document.getElementById("kpi-detractors");

  if (kpiNps) kpiNps.textContent = data.nps.toFixed(2);
  if (kpiPromoters) kpiPromoters.textContent = data.promoters.toFixed(2) + "%";
  if (kpiPassives) kpiPassives.textContent = data.passives.toFixed(2) + "%";
  if (kpiDetractors) kpiDetractors.textContent = data.detractors.toFixed(2) + "%";

  // Update progress bars
  animateBar("kpi-nps-bar", 80);
  animateBar("kpi-pro-bar", data.promoters);
  animateBar("kpi-pas-bar", data.passives);
  animateBar("kpi-det-bar", data.detractors);
}

// ── Render School Comparison for Filtered School ──────────────
function renderSchoolComparisonFiltered(school) {
  const ctx = getCtx("schoolNpsChart");
  if (!ctx) return;
  
  const labels = ["2025", "2026"];
  const d25 = [npsData.years["2025"].schools[school].nps];
  const d26 = [npsData.years["2026"].schools[school].nps];

  // Destroy existing chart if it exists
  if (CHARTS.schoolNps) CHARTS.schoolNps.destroy();

  CHARTS.schoolNps = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: `${school} 2025 NPS`, data: d25, backgroundColor: "rgba(220,38,38,0.75)", borderRadius: 6, borderSkipped: false },
        { label: `${school} 2026 NPS`, data: d26, backgroundColor: "rgba(37,99,235,0.8)",  borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: AXIS_OPTIONS,
      plugins: { legend: LEGEND_OPT }
    }
  });
}

// ── Render Doughnut Chart for Filtered School ────────────────
function renderRespondentDoughnutFiltered(kpiData) {
  const ctx = getCtx("respondentBreakdownChart");
  if (!ctx) return;

  // Destroy existing chart if it exists
  if (CHARTS.doughnut) CHARTS.doughnut.destroy();

  CHARTS.doughnut = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Promoters", "Passives", "Detractors"],
      datasets: [{
        data: [kpiData.promoters, kpiData.passives, kpiData.detractors],
        backgroundColor: ["#059669", "#d97706", "#dc2626"],
        borderWidth: 2,
        borderColor: "#ffffff",
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: "72%",
      animation: { animateRotate: true, duration: 1400, easing: "easeOutQuart" },
      plugins: {
        legend: { ...LEGEND_OPT, display: true },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw.toFixed(2)}%` } }
      }
    }
  });
}

// ── Render Department Comparison (CSE, ECE, ME, R_AI) ────────
function renderDeptComparisonFiltered(dept) {
  const ctx = getCtx("schoolNpsChart");
  if (!ctx) return;

  const labels = ["2025", "2026"];
  const d25 = [npsData.years["2025"].departments_SOE[dept]?.nps ?? 0];
  const d26 = [npsData.years["2026"].departments_SOE[dept]?.nps ?? 0];

  // Destroy existing chart if it exists
  if (CHARTS.schoolNps) CHARTS.schoolNps.destroy();

  CHARTS.schoolNps = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: `${dept} 2025 NPS`, data: d25, backgroundColor: "rgba(220,38,38,0.75)", borderRadius: 6, borderSkipped: false },
        { label: `${dept} 2026 NPS`, data: d26, backgroundColor: "rgba(37,99,235,0.8)",  borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: AXIS_OPTIONS,
      plugins: { legend: LEGEND_OPT }
    }
  });
}

function getCtx(id) {
  const canvas = document.getElementById(id);
  return canvas ? canvas.getContext("2d") : null;
}

const GRID_COLOR    = "#f1f5f9";
const TICK_COLOR    = "#94a3b8";
const AXIS_OPTIONS  = {
  y: {
    grid: { color: GRID_COLOR },
    ticks: { color: TICK_COLOR, font: { size: 11 } },
    border: { display: false }
  },
  x: {
    grid: { display: false },
    ticks: { color: TICK_COLOR, font: { size: 11 } },
    border: { display: false }
  }
};
const LEGEND_OPT = {
  display: true,
  position: "bottom",
  labels: { color: "#475569", padding: 20, boxWidth: 10, pointStyle: "circle", font: { size: 12 } }
};

function renderSchoolNpsComparison() {
  const ctx = getCtx("schoolNpsChart");
  if (!ctx) return;
  const labels = ["SOL", "SOB", "SOEdu", "SOE", "SOS"];
  const d25 = labels.map(s => npsData.years["2025"].schools[s].nps);
  const d26 = labels.map(s => npsData.years["2026"].schools[s].nps);

  CHARTS.schoolNps = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "2025 NPS", data: d25, backgroundColor: "rgba(220,38,38,0.75)", borderRadius: 6, borderSkipped: false },
        { label: "2026 NPS", data: d26, backgroundColor: "rgba(37,99,235,0.8)",  borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: AXIS_OPTIONS,
      plugins: { legend: LEGEND_OPT }
    }
  });
}

function renderRespondentDoughnut() {
  const ctx = getCtx("respondentBreakdownChart");
  if (!ctx) return;
  const overall = npsData.years["2026"].overall;
  CHARTS.doughnut = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Promoters", "Passives", "Detractors"],
      datasets: [{
        data: [overall.promoters, overall.passives, overall.detractors],
        backgroundColor: ["#059669", "#d97706", "#dc2626"],
        borderWidth: 2,
        borderColor: "#ffffff",
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: "72%",
      animation: { animateRotate: true, duration: 1400, easing: "easeOutQuart" },
      plugins: {
        legend: { ...LEGEND_OPT, display: true },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw.toFixed(2)}%` } }
      }
    }
  });
}

function renderDeptNps() {
  const ctx = getCtx("deptNpsChart");
  if (!ctx) return;
  const labels = ["CSE", "ECE", "ME", "R & AI"];
  const keys   = ["CSE", "ECE", "ME", "R_AI"];
  const d25 = keys.map(k => npsData.years["2025"].departments_SOE[k]?.nps ?? 0);
  const d26 = keys.map(k => npsData.years["2026"].departments_SOE[k]?.nps ?? 0);

  CHARTS.dept = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "2025 NPS", data: d25, backgroundColor: "rgba(220,38,38,0.65)",  borderRadius: 6, borderSkipped: false },
        { label: "2026 NPS", data: d26, backgroundColor: "rgba(37,99,235,0.78)",   borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: AXIS_OPTIONS,
      plugins: { legend: LEGEND_OPT }
    }
  });
}

function renderTrendLine() {
  const ctx = getCtx("trendChart");
  if (!ctx) return;
  CHARTS.trend = new Chart(ctx, {
    type: "line",
    data: {
      labels: ["2025", "2026"],
      datasets: [{
        label: "University NPS",
        data: [-23.50, -19.90],
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.08)",
        borderWidth: 3,
        pointBackgroundColor: "#2563eb",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 3,
        pointRadius: 8,
        pointHoverRadius: 11,
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1400, easing: "easeOutQuart" },
      scales: { ...AXIS_OPTIONS, y: { ...AXIS_OPTIONS.y, suggestedMin: -30, suggestedMax: 0 } },
      plugins: { legend: { display: false } }
    }
  });
}

function renderPromoterCount() {
  const ctx = getCtx("promoterCountChart");
  if (!ctx) return;
  const labels = ["SOL", "SOB", "SOEdu", "SOE", "SOS"];
  const p25 = labels.map(s => npsData.years["2025"].schools[s].promoters ?? 0);
  const p26 = labels.map(s => npsData.years["2026"].schools[s].promoters ?? 0);

  CHARTS.promoters = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "2025 Promoters", data: p25, backgroundColor: "rgba(5,150,105,0.5)",  borderRadius: 6, borderSkipped: false },
        { label: "2026 Promoters", data: p26, backgroundColor: "rgba(5,150,105,0.85)", borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: AXIS_OPTIONS,
      plugins: { legend: LEGEND_OPT }
    }
  });
}

function renderSchoolOnly(canvasId, year, color) {
  const ctx = getCtx(canvasId);
  if (!ctx) return;
  const labels = ["SOL", "SOB", "SOEdu", "SOE", "SOS"];
  const data = labels.map(s => npsData.years[year].schools[s].nps);
  CHARTS[canvasId] = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: `${year} NPS`,
        data,
        backgroundColor: data.map(v => v >= 0 ? "rgba(5,150,105,0.78)" : color),
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: AXIS_OPTIONS,
      plugins: { legend: { display: false } }
    }
  });
}

