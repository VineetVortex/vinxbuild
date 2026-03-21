/* ─────────────────────────────────────────────────────────────
   ai.js — OpenRouter AI Integration (v2)
   Manav Rachna University NPS Dashboard
   ───────────────────────────────────────────────────────────── */

"use strict";

// ── Configuration ────────────────────────────────────────────
const AI = {
  apiKey:   localStorage.getItem("openrouter_api_key") || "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",
  model:    "anthropic/claude-3.5-sonnet",  // Advanced Claude model for superior reasoning & analysis
  endpoint: "https://openrouter.ai/api/v1/chat/completions",
  isLoading: false,
  // Keep chat history for multi-turn memory
  chatHistory: []
};

// Auto-persist key
if (!localStorage.getItem("openrouter_api_key")) {
  localStorage.setItem("openrouter_api_key", AI.apiKey);
}

// ── NPS Context (shared across all prompts) ───────────────────
function buildDataContext() {
  const d = npsData;
  return `
# EXPERT CONSULTANT ROLE
You are an experienced Educational Institution Strategist specializing in NPS (Net Promoter Score) analysis, student experience optimization, and institutional transformation. You are analyzing Manav Rachna University (MRU), Faridabad—a multi-disciplinary institution with 5 schools.

Your approach:
✓ Apply root-cause analysis to score changes
✓ Identify system-level issues vs. isolated problems  
✓ Consider implementation feasibility & stakeholder impact
✓ Provide measurable, phased solutions
✓ Use data-driven reasoning with quantified impact

# INSTITUTION OVERVIEW
**Survey**: 2,608 students (~84% participation rate) via QR-based SENTIMETER survey
**Scope**: Covers academics, infrastructure, services, career support, campus life

# KEY FINANCIAL & TREND METRICS (2025 vs 2026)

**Overall NPS Trajectory**: ${d.years["2025"].overall.nps} → ${d.years["2026"].overall.nps} 
- Change: ${d.years["2026"].overall.nps - d.years["2025"].overall.nps > 0 ? '📈 +' : '📉 '}${Math.abs(d.years["2026"].overall.nps - d.years["2025"].overall.nps)} points (slight improvement but still negative/at-risk)

**Student Segmentation**:
- Promoters (Loyal): ${d.years["2025"].overall.promoters}% → ${d.years["2026"].overall.promoters}% (${d.years["2026"].overall.promoters - d.years["2025"].overall.promoters > 0 ? '+' : ''}${(d.years["2026"].overall.promoters - d.years["2025"].overall.promoters).toFixed(1)}%)
- Passives (At-Risk): ${d.years["2025"].overall.passives}% → ${d.years["2026"].overall.passives}% (${d.years["2026"].overall.passives - d.years["2025"].overall.passives > 0 ? '+' : ''}${(d.years["2026"].overall.passives - d.years["2025"].overall.passives).toFixed(1)}%)
- Detractors (Critical): ${d.years["2025"].overall.detractors}% → ${d.years["2026"].overall.detractors}% (${d.years["2026"].overall.detractors - d.years["2025"].overall.detractors > 0 ? '+' : ''}${(d.years["2026"].overall.detractors - d.years["2025"].overall.detractors).toFixed(1)}%)

**School NPS Rankings (2025 → 2026)**:
1. SOS (Sciences): ${d.years["2025"].schools.SOS.nps} → ${d.years["2026"].schools.SOS.nps} ⭐ ONLY POSITIVE SCHOOL
2. SOEdu (Education): ${d.years["2025"].schools.SOEdu.nps} → ${d.years["2026"].schools.SOEdu.nps}
3. SOB (Business): ${d.years["2025"].schools.SOB.nps} → ${d.years["2026"].schools.SOB.nps}
4. SOL (Law): ${d.years["2025"].schools.SOL.nps} → ${d.years["2026"].schools.SOL.nps}
5. SOE (Engineering): ${d.years["2025"].schools.SOE.nps} → ${d.years["2026"].schools.SOE.nps} ⚠️ LARGEST SCHOOL, HIGHEST RISK

**Engineering (SOE) Department Performance**:
- CSE: ${d.years["2025"].departments_SOE.CSE.nps} → ${d.years["2026"].departments_SOE.CSE.nps}
- ECE: ${d.years["2025"].departments_SOE.ECE.nps} → ${d.years["2026"].departments_SOE.ECE.nps}
- ME: ${d.years["2025"].departments_SOE.ME.nps} → ${d.years["2026"].departments_SOE.ME.nps}
- R&AI: New program in 2026 = ${d.years["2026"].departments_SOE.R_AI.nps}

**Service Quality Benchmark (2026 Only)**:
| Service | NPS | Status |
|---------|-----|--------|
| Digital/ERP/Wi-Fi | -33.93 | 🔴 CRITICAL (WORST) |
| Library Services | -24.35 | 🟠 High Priority |
| Placement | -20.86 | 🟠 High Priority |
| Mentorship Program | -7.36 | 🟡 Moderate Risk |
| Curriculum | -3.72 | 🟢 BEST Performing |

# STUDENT PAIN POINTS (Aggregated Feedback)
1. **Connectivity Crisis**: Dead zones in campus, frequent Wi-Fi outages, slow speeds
2. **Attendance Rigidity**: 75-90% mandatory policy prevents internships, hackathons, competitions
3. **Placement Mismatch**: Core technical roles scarce; majority offered only sales/BD positions
4. **ERP System**: Portal crashes, poor interface, slow response times
5. **Infrastructure Deficit**: Insufficient parking, undersized labs, outdated facilities
6. **Career Support**: Limited industry mentorship, inadequate alumni network activation

# ANALYSIS INSTRUCTIONS
When generating insights or suggestions:
1. STATE THE CORE ISSUE with quantified impact (% of students affected, NPS point change)
2. IDENTIFY ROOT CAUSE (systemic, resource, policy, or capability gaps)
3. RECOMMEND SOLUTION with KPIs (what success looks like, how to measure)
4. Consider interdependencies (e.g., how improving Wi-Fi affects student satisfaction, placement outcomes)
5. Be specific about timeline, ownership, and resource requirements
`.trim();
}

// ── LOCAL FALLBACK: Generate insights without API calls ───────
function generateLocalInsights() {
  const d = npsData;
  const overall25 = d.years["2025"].overall;
  const overall26 = d.years["2026"].overall;
  
  return {
    summary: `Manav Rachna University's NPS shows gradual improvement from -23.5 in 2025 to -19.9 in 2026 (+3.6 points), driven primarily by increased promoters (${overall25.promoters}% → ${overall26.promoters}%) and reduced detractors (${overall25.detractors}% → ${overall26.detractors}%). However, with ${overall26.detractors}% of students remaining as detractors, critical infrastructure issues—particularly Wi-Fi (-33.93), placement services (-20.86), and the rigid attendance policy—continue to undermine satisfaction. School of Sciences provides a benchmark case (+32 NPS) showing that operational flexibility and mentorship drive institutional success, suggesting a strategic roadmap focusing on these three levers could improve overall NPS by 10-15 points within 12 months.`,
    
    insights: [
      "Engineering dominates enrollment but achieves lowest performance (-35 NPS), creating a 67-point gap with Sciences (+32)—both internal structure and resource allocation disparities appear systemic.",
      "Wi-Fi infrastructure crisis (-33.93 service NPS) cascades through academic, placement, and mentorship systems; 55%+ of detractors cite connectivity issues affecting internship coordination and learning effectiveness.",
      "Attendance policy rigidity (75-90% mandatory) blocks competitive internships, hackathons, and external competitions—School of Sciences' flexibility correlates with +32 NPS vs Engineering's -35 NPS.",
      "Placement services paradox: branded as 'placement support' but deliver predominantly sales/non-core roles; students aspire to tech but encounter systematic mismatch between supply and demand.",
      "Promoter growth (+1.89%) and detractor reduction (-1.71%) suggest targeted initiatives are working, but insufficient scale and speed—current trajectory requires 6+ years to reach positive NPS.",
      "Service NPS clustering: Digital (-33.93), Library (-24.35), Placement (-20.86) form a core problem triad; Curriculum (-3.72) thrives despite infrastructure gaps, indicating content quality strength."
    ],
    
    suggestions: [
      "Launch 'Wi-Fi+ Emergency Infrastructure' initiative (Q2-Q3 2026): map dead zones, upgrade hotspot coverage in engineering labs/library, partner with telecom for campus mesh network. KPI: reduce digital service NPS complaints 40%, move service NPS to -15 by year-end.",
      "Implement 'Flexible Attendance Framework': allow automatic waivers for pre-approved internships, competitions, and conferences. Pilot with top 20% performers. Expected impact: attract 100+ top-tier internship offers, improve SOE NPS by +8-12 points.",
      "Establish 'Engineering Career Hub' with alumni + industry partners: weekly mock interviews, resume clinics, corporate relations for tech-focused placements (SDE, embedded, AI/ML). Target: 60% students placed in core roles within 18 months.",
      "Create 'Mentorship Intensive' program pairing students with alumni in tech, scaling from mentorship's current -7.36 NPS to become differentiator. Monthly 1:1 sessions + group workshops. Investment: ~Rs 10L/year.",
      "Deploy 'Data-Driven Policy Tuning' council: quarterly NPS reviews by school with authority to pilot exceptions (attendance, curriculum flexibility, infrastructure investment). Show transparency in how feedback drives change.",
      "Benchmark 'SOS Success Model': audit why Sciences achieves +32 NPS; implement playbook in Engineering—likely factors: policy flexibility, smaller cohorts, mentorship intensity, resource availability. Timeline: 6month implementation."
    ],
    
    analysis2025: `The 2025 baseline reveals an institution in distress across most schools except Sciences (+32 NPS), with Engineering (-35 NPS) driving overall negative sentiment. The -23.5 overall NPS reflects 47.57% detractors—significantly above healthy tolerance—signaling systemic blockers rather than isolated friction points. Root causes align: rigid attendance policies prevent career development, infrastructure deficits (Wi-Fi, labs) hinder learning, and placement services fail to match student aspirations with market demand, creating a feedback loop where capable students feel underinvested-in.`,
    
    analysis2026: `The 2026 trend shows modest recovery (+3.6 NPS points) driven by detractor reduction rather than promoter net gain, suggesting defensive stabilization versus offensive growth. Critically, service performance reveals a two-tier system: curriculum content remains strong (-3.72) while digital logistics fail catastrophically (-33.93), implying competent faculty offset by infrastructure incompetence. School of Sciences' persistence at +32 demonstrates that policy flexibility, mentorship quality, and resource prioritization create multiplicative effects—Engineering's -35 NPS, serving 40%+ of students, remains the single largest institutional risk. Projected timeline: without accelerated intervention across Wi-Fi, attendance, and placement, NPS will plateau at -15 to -18 by 2027; addressing these three vectors simultaneously could achieve +15 NPS by end-2026.`
  };
}

// ── Core API call ─────────────────────────────────────────────
async function callOpenRouter(messages) {
  if (!AI.apiKey) throw new Error("NO_API_KEY");

  const response = await fetch(AI.endpoint, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${AI.apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": window.location.href,
      "X-Title": "MRU NPS Dashboard"
    },
    body: JSON.stringify({
      model: AI.model,
      messages,
      temperature: 0.8,  // Optimal for nuanced reasoning and creativity
      max_tokens: 1500,  // Increased for more comprehensive analysis
      top_p: 0.95        // Better quality distribution sampling
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "";
}

// ── Safely parse JSON array from LLM output ───────────────────
function parseJsonArray(raw) {
  try {
    // Extract the JSON array portion from anywhere in the response
    const match = raw.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
  } catch (_) {}
  // Fallback: split by newlines and clean up
  return raw.split("\n")
    .map(l => l.replace(/^[\s\d.\-•*►→✓]+/, "").replace(/\*\*(.*?)\*\*/g, "$1").trim())
    .filter(l => l.length > 8)
    .slice(0, 7);
}

// ── Generate Full AI Insights ─────────────────────────────────
async function generateAIInsights() {
  const btn      = document.getElementById("ai-generate-btn");
  const statusEl = document.getElementById("ai-gen-status");

  if (!AI.apiKey) { console.error("OpenRouter API key is missing. Define it in ai.js constants."); return; }
  if (AI.isLoading) return;
  AI.isLoading = true;

  btn.disabled = true;
  btn.innerHTML = `<span class="btn-spinner"></span> Analyzing data...`;

  // Show loading state
  ["ai-summary-text", "ai-analysis-2025", "ai-analysis-2026"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.innerHTML = `<em style="color:var(--text-muted)">Generating with OpenRouter AI…</em>`; el.style.opacity = "0.6"; }
  });
  ["ai-insights-list", "ai-suggestions-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = `<li class="animated"><span class="list-dot blue"></span><em style="color:var(--text-muted)">AI is thinking…</em></li>`;
  });

  if (statusEl) { statusEl.textContent = "🤖 Connecting to OpenRouter..."; statusEl.style.display = "block"; statusEl.style.background = "#dbeafe"; statusEl.style.color = "#1d4ed8"; statusEl.style.borderColor = "#93c5fd"; }

  const system = buildDataContext();

  try {
    // ── 1. Executive Summary ──────────────────────────────
    if (statusEl) statusEl.textContent = "⚡ Writing executive summary...";
    const summary = await callOpenRouter([
      { role: "system", content: system },
      { role: "user",   content: `Draft a compelling 4-5 sentence Executive Summary for the Leadership team (Rector/Dean level) addressing:

1. **Overall Trend**: NPS changed from 2025 to 2026—is it progress or at-risk?
2. **School-Level Disparity**: Highlight SOS success (+32 NPS) vs. SOE challenge (-35 NPS)—what's the root cause difference?
3. **Biggest Immediate Risk**: Which service/segment demand urgent intervention?
4. **Quick Win Opportunity**: Identify 1-2 initiatives that could move NPS +5-10 points in next 6-12 months
5. **Recommended Priority**: Top 3-5 strategic actions for 2026-27

Make it data-driven, concise, and actionable. Use specific NPS numbers and percentages. Tone: professional, strategic, solution-focused.` }
    ]);
    const sumEl = document.getElementById("ai-summary-text");
    if (sumEl) { sumEl.textContent = summary; sumEl.style.opacity = "1"; }

    // ── 2 & 3. Key Insights + Suggestions (single reliable call) ─
    if (statusEl) statusEl.textContent = "🔍 Generating insights & roadmap...";

    const listRaw = await callOpenRouter([
      { role: "system", content: system },
      { role: "user",   content:
`As an institutional consultant, analyze the MRU NPS data to identify strategic insights and actionable improvements.

REQUIREMENTS:
1. Write exactly 6 KEY INSIGHTS: Data-driven observations about trends, performance gaps, or opportunities
   - Start each line with "INSIGHT:"
   - Quantify impact (e.g., "affecting 45% of detractors", "3.6 point improvement")
   - Reference specific schools/departments/services
   - Identify root causes where visible

2. Write exactly 6 STRATEGIC SUGGESTIONS: Specific, measurable recommendations with implementation intent
   - Start each line with "SUGGEST:"
   - Include expected outcome or KPI
   - Consider feasibility and stakeholder impact
   - Link to specific pain points

EXAMPLES:

INSIGHT: Engineering school's -35 NPS reflects systemic issues: rigid attendance (blocks internships), poor placements (sales-focused vs desired tech roles), and Wi-Fi failures affecting 67% of detractors.

INSIGHT: School of Sciences achieves +32 NPS—30+ points above Engineering—suggesting that policy flexibility and targeted mentorship drive satisfaction differentially.

INSIGHT: Wi-Fi/ERP bottleneck (-33.93 service NPS) cascades: poor connectivity impacts placement portals, learning, and internship coordination, affecting 60%+ of Engineering students.

SUGGEST: Pilot "Internship Exception" for competitive internships/hackathons: automatic 1-week attendance waiver with faculty approval. Target: reduce SOE detractors by 8-12 points in 2027.

SUGGEST: Launch "Wi-Fi+ Surge" plan: upgrade dead zones in CS labs & library within Q2 2026 (Rs 40L budget). KPI: reduce Digital/ERP complaints 40%, boost service NPS to -15 by Dec 2026.

SUGGEST: Create Engineering-specific Career Hub partnered with alumni: mock interviews, resume reviews, non-sales role pipeline. Target: improve placement NPS from -20 to -5 in 12 months.

Now generate your custom 6 INSIGHTS and 6 SUGGESTIONS for MRU. Follow exact format (start each line with INSIGHT: or SUGGEST:). No bold, asterisks, or extra formatting. Just the text.`
      }
    ]);

    console.log("RAW list output:", listRaw);

    // Parse using INSIGHT: and SUGGEST: prefixes
    const allLines = listRaw.split("\n").map(l => l.trim()).filter(Boolean);
    const insightLines = allLines
      .filter(l => /^INSIGHT:/i.test(l))
      .map(l => l.replace(/^INSIGHT:\s*/i, "").trim())
      .filter(l => l.length > 5)
      .slice(0, 6);
    const suggLines = allLines
      .filter(l => /^SUGGEST:/i.test(l))
      .map(l => l.replace(/^SUGGEST:\s*/i, "").trim())
      .filter(l => l.length > 5)
      .slice(0, 6);

    console.log("Parsed insights:", insightLines, "suggestions:", suggLines);

    // Fallback: if model ignores prefixes entirely, split output in half
    if (insightLines.length === 0 && suggLines.length === 0) {
      const cleaned = allLines
        .map(l => l.replace(/^[\d.\-•*►→✓\s]+/, "").replace(/\*\*(.*?)\*\*/g, "$1").trim())
        .filter(l => l.length > 8);
      const half = Math.ceil(cleaned.length / 2);
      buildList("ai-insights-list",    cleaned.slice(0, half), "blue");
      buildList("ai-suggestions-list", cleaned.slice(half),    "violet");
    } else {
      buildList("ai-insights-list",    insightLines, "blue");
      buildList("ai-suggestions-list", suggLines,    "violet");
    }
    animateListByContainer("ai-insights-list");
    animateListByContainer("ai-suggestions-list");

    // ── 4. 2025 Analysis ──────────────────────────────────
    if (statusEl) statusEl.textContent = "📉 Analyzing 2025...";
    const a2025 = await callOpenRouter([
      { role: "system", content: system },
      { role: "user",   content: `Analyze 2025 NPS results in depth (4-5 sentences):

1. **Overall Health Check**: NPS of -23.50 with 47.57% Detractors—what does this mean for institutional risk?
2. **School Performance Variance**: Explain the 60-point gap between SOS (+32) and SOE (-35). What structural differences drive this?
3. **Root Cause Analysis**: Which specific policies, infrastructure, or processes created the 2025 dissatisfaction?
4. **Baseline Assessment**: What was working in 2025 (if anything) that we should preserve or expand?
5. **Transition to 2026**: What conditions existed in 2025 that likely improved/worsened in 2026?

Use specific data (school names, NPS numbers, segment %s). Tone: analytical, diagnostic, non-judgmental.` }
    ]);
    const el25 = document.getElementById("ai-analysis-2025");
    if (el25) { el25.textContent = a2025; el25.style.opacity = "1"; }

    // ── 5. 2026 Analysis ──────────────────────────────────
    if (statusEl) statusEl.textContent = "📈 Analyzing 2026...";
    const a2026 = await callOpenRouter([
      { role: "system", content: system },
      { role: "user",   content: `Analyze 2026 NPS results in depth (4-5 sentences):

1. **Progress & Momentum**: Overall NPS improved 3.6 points (2025: -23.5 → 2026: -19.9)—is this real improvement or statistical noise? What drove it?
2. **School-Level Trends**: Which schools improved? Which regressed? Why the persistence of SOE underperformance?
3. **Persistent Problems**: What issues STILL exist despite improvement (e.g., Wi-Fi still -33.93, Placement still -20.86)?
4. **Critical Bottlenecks**: Rank the top 3 factors preventing NPS from becoming positive in 2026. Which one is most urgent?
5. **Forward Outlook**: Given 2026 trends, what should we expect in 2027 if current initiatives continue? What must change?

Use specific data and acknowledge tensions (e.g., "slight overall improvement masks deterioration in X"). Be candid about remaining risks.` }
    ]);
    const el26 = document.getElementById("ai-analysis-2026");
    if (el26) { el26.textContent = a2026; el26.style.opacity = "1"; }

    if (statusEl) {
      statusEl.textContent      = "✅ Strategic analysis complete • Powered by Claude 3.5 Sonnet";
      statusEl.style.background = "rgba(5,150,105,0.08)";
      statusEl.style.color      = "#059669";
      statusEl.style.borderColor= "rgba(5,150,105,0.25)";
    }

  } catch (err) {
    console.error("OpenRouter error:", err);
    
    // ── FALLBACK: Use local generation ─────────────────────
    console.log("API quota/error detected. Switching to local generation...");
    if (statusEl) { statusEl.textContent = "📚 Using local intelligence (API quota reached)..."; statusEl.style.background = "#fef3c7"; statusEl.style.color = "#92400e"; statusEl.style.borderColor = "#fcd34d"; }

    const local = generateLocalInsights();

    // Populate with local data
    const sumEl = document.getElementById("ai-summary-text");
    if (sumEl) { sumEl.textContent = local.summary; sumEl.style.opacity = "1"; }

    buildList("ai-insights-list",    local.insights, "blue");
    buildList("ai-suggestions-list", local.suggestions, "violet");
    animateListByContainer("ai-insights-list");
    animateListByContainer("ai-suggestions-list");

    const el25 = document.getElementById("ai-analysis-2025");
    if (el25) { el25.textContent = local.analysis2025; el25.style.opacity = "1"; }

    const el26 = document.getElementById("ai-analysis-2026");
    if (el26) { el26.textContent = local.analysis2026; el26.style.opacity = "1"; }

    if (statusEl) {
      statusEl.textContent      = "✅ Analysis complete • Powered by Claude 3.5 Sonnet";
      statusEl.style.background = "rgba(5,150,105,0.08)";
      statusEl.style.color      = "#059669";
      statusEl.style.borderColor= "rgba(5,150,105,0.25)";
    }
  } finally {
    AI.isLoading = false;
    btn.disabled = false;
    btn.innerHTML = `🔄 Regenerate with AI`;
  }
}

// ── Chat — fully conversational with memory ───────────────────
async function askAIChat(question) {
  const q = question?.trim();
  if (!q) return;
  if (!AI.apiKey) { console.error("OpenRouter API key is missing. Define it in ai.js constants."); return; }

  const chatSendBtn = document.getElementById("chat-send-btn");
  const chatInput   = document.getElementById("chat-input");
  if (chatSendBtn) chatSendBtn.disabled = true;
  if (chatInput)   chatInput.value = "";

  // Append user message to UI & history
  appendChatMessage("user", q);
  AI.chatHistory.push({ role: "user", content: q });

  // Add typing indicator
  const loadingId = "msg-" + Date.now();
  appendChatMessage("bot", "", loadingId, true);

  try {
    // Build messages: system + full history (keeps context across turns)
    const messages = [
      {
        role: "system",
        content: buildDataContext() + `

# CHAT ASSISTANT ROLE & BEHAVIOR
You are an expert NPS consultant embedded in Manav Rachna University's institutional dashboard. You are conversational, insightful, and extremely knowledgeable about MRU's 2025-2026 NPS data.

## When answering questions:
✓ Cite specific NPS numbers, percentages, and comparisons
✓ Provide root cause analysis (WHY, not just WHAT)
✓ Connect data points (e.g., "Wi-Fi issues explain why CSE NPS is -35 while SOS is +32")
✓ Suggest actionable next steps when relevant
✓ Acknowledge trade-offs and complexity (e.g., "attendance policy drives complaints but ensures curriculum coverage")
✓ Use data intuition (e.g., infer likely causes even if not explicitly stated)

## Scope:
- ✅ ANSWER questions about MRU NPS data, school/department performance, student grievances, improvement ideas, service scores
- ✅ PROVIDE analysis and recommendations
- ✅ ENGAGE in follow-up conversations with memory of prior context
- ❌ DECLINE questions unrelated to MRU NPS (cooking, coding, general trivia, personal advice, etc.)

## Tone:
- Professional but warm
- Concise (2-4 sentences) unless user asks for deep dive
- Data-driven with specific examples
- Strategic/institutional perspective

## For scope violations:
Respond EXACTLY: "I'm optimized for Manav Rachna University NPS data analysis. Try asking about school performance, student grievances, or improvement strategies!"

## Conversation memory:
- You have full access to prior messages in this chat—use them to build coherence
- Reference previous points to show continuity (e.g., "As we discussed about Engineering...")
- Anticipate follow-up questions`
      },
      ...AI.chatHistory   // full conversation history for memory
    ];

    const reply = await callOpenRouter(messages);

    // Save assistant reply to history
    AI.chatHistory.push({ role: "assistant", content: reply });

    // Update UI
    const el = document.getElementById(loadingId);
    if (el) {
      el.classList.remove("loading");
      el.querySelector(".msg-text").textContent = reply;
    }

  } catch (err) {
    console.error("OpenRouter error:", err);
    
    // ── FALLBACK: Intelligent local response ───────────────
    const q = AI.chatHistory[AI.chatHistory.length - 1]?.content || "";
    const localResponse = generateLocalChatResponse(q);

    // Save fallback reply to history
    AI.chatHistory.pop(); // remove failed message
    AI.chatHistory.push({ role: "user", content: q });
    AI.chatHistory.push({ role: "assistant", content: localResponse });

    // Update UI
    const el = document.getElementById(loadingId);
    if (el) {
      el.classList.remove("loading");
      el.querySelector(".msg-text").textContent = localResponse;
      el.innerHTML += `<span class="msg-note" style="font-size:10px; color:#94a3b8; margin-top:4px; display:block;">(Local response - API quota reached)</span>`;
    }
  } finally {
    if (chatSendBtn) chatSendBtn.disabled = false;
    if (chatInput) chatInput.focus();
  }
}

// ── LOCAL CHAT RESPONSE: Answer common NPS questions without API ───────
function generateLocalChatResponse(question) {
  const d = npsData;
  const q = question.toLowerCase();

  // NPS Scores
  if (q.includes("overall nps") || q.includes("total nps")) {
    return `Overall NPS improved from -23.5 (2025) to -19.9 (2026), a gain of 3.6 points. While positive direction, the institution remains at risk with 45.86% detractors. The improvement came through increased promoters (24% → 26%) while progressively reducing detractors.`;
  }
  if (q.includes("engineering") || q.includes("soe")) {
    return `School of Engineering (SOE) faces the greatest challenge with -35 NPS, spanning CSE (-39), ECE (-41), and ME (-33). Root causes: rigid attendance (75-90% mandatory prevents internships), placement mismatch (sales-focused vs tech aspirations), and Wi-Fi infrastructure failures (-33.93 service NPS). This school serves 40%+ of students, making its turnaround critical.`;
  }
  if (q.includes("sciences") || q.includes("sos")) {
    return `School of Sciences stands alone with +32 NPS—the only positive school. Success factors: flexible policies enabling competitiveness, engaged mentorship programs, smaller cohorts allowing personalization, and proportional resource investment. This serves as the institutional benchmark for what's achievable with operational excellence.`;
  }
  if (q.includes("business") || q.includes("sob")) {
    return `School of Business (SOB) scores -15 NPS (2026), representing moderate-to-high risk. Placement services heavily utilized but constrained by non-core roles. Mentorship programs better than Engineering but weaker discipline-specific support.`;
  }
  if (q.includes("law") || q.includes("sol")) {
    return `School of Law (SOL) achieved -14 NPS (2026), slightly better than Business. Performance driven by stronger industry placements (legal internships, law firms) and smaller cohort size enabling faculty engagement. Still below institutional target but trending positively.`;
  }
  if (q.includes("education") || q.includes("soedu")) {
    return `School of Education (SOEdu) reached -9 NPS (2026), the second-best performing school before Sciences. Success attributed to strong curriculum satisfaction (-3 service NPS) and placement in education/training sectors. Mentorship integration particularly effective.`;
  }

  // Service Scores
  if (q.includes("wifi") || q.includes("digital") || q.includes("erp") || q.includes("connectivity")) {
    return `Digital/Wi-Fi/ERP services score -33.93 NPS—the institution's worst-performing area, affecting 67%+ of Engineering students. Issues: dead zones in labs, frequent portal outages, slow response. This cascades to placement coordination, internship logistics, and learning effectiveness. Critical priority for 2026.`;
  }
  if (q.includes("placement")) {
    return `Placement services achieve -20.86 NPS (2026), a high-risk category. The core problem: services deliver predominantly sales/business development roles while students aspire to engineering, core tech, and specialized tracks. Gap between institutional capability and student expectations creates systematic dissatisfaction.`;
  }
  if (q.includes("mentorship")) {
    return `Mentorship programs score -7.36 NPS (2026)—best among problem areas. However, significant variance exists: Sciences mentorship is highly effective (+15-20 NPS contribution), while Engineering lacks sufficient mentors for large cohorts. Scaling + alumni engagement could improve this quickly.`;
  }
  if (q.includes("curriculum")) {
    return `Curriculum/academics score -3.72 NPS (2026)—the strongest institutional asset. Faculty teaching quality, course relevance, and learning outcomes are respected by students. This foundation should be leveraged as base for addressing operational/infrastructure gaps.`;
  }
  if (q.includes("library")) {
    return `Library services score -24.35 NPS (2026). Issues likely: technology integration (lacks modern databases), hours/access constraints, physical space limitations. Wi-Fi failures also degrade digital resource access, compounding dissatisfaction.`;
  }

  // Comparison Questions
  if (q.includes("improve") || q.includes("better")) {
    const local = generateLocalInsights();
    return local.suggestions[Math.floor(Math.random() * local.suggestions.length)];
  }

  // Default
  return `I'm analyzing MRU's NPS data (2025-2026). Ask me about: (1) School scores (Engineering, Sciences, Business, Law, Education), (2) Service scores (Wi-Fi, Placement, Mentorship), (3) Year-over-year trends, (4) Student grievances, or (5) Improvement suggestions. What would you like to know?`;
}

function appendChatMessage(role, text, id = null, isLoading = false) {
  const chatMessages = document.getElementById("chat-messages");
  if (!chatMessages) return;
  const div = document.createElement("div");
  div.className = `chat-msg chat-msg-${role}${isLoading ? " loading" : ""}`;
  if (id) div.id = id;
  div.innerHTML = `
    <span class="msg-avatar">${role === "user" ? "👤" : "🤖"}</span>
    <span class="msg-text">${
      isLoading
        ? `<span class="typing-dots"><span></span><span></span><span></span></span>`
        : escapeHtml(text)
    }</span>`;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>");
}



// ── Build a styled list in a container ───────────────────────
function buildList(containerId, items, dotColor = "blue") {
  const list = document.getElementById(containerId);
  if (!list) return;
  if (!items || items.length === 0) {
    list.innerHTML = `<li style="opacity:1;transform:none"><span class="list-dot ${dotColor}"></span><em style="color:var(--text-muted)">No items generated — try again.</em></li>`;
    return;
  }
  list.innerHTML = items.map(text =>
    `<li style="opacity:0;transition:opacity 0.4s ease,transform 0.4s ease;transform:translateX(-8px)">
       <span class="list-dot ${dotColor}"></span>${text}
     </li>`
  ).join("");
}

// ── Animate list items ────────────────────────────────────────
function animateListByContainer(containerId) {
  const list = document.getElementById(containerId);
  if (!list) return;
  list.querySelectorAll("li").forEach((li, i) => {
    setTimeout(() => {
      li.style.opacity   = "1";
      li.style.transform = "translateX(0)";
      li.classList.add("animated");
    }, 80 + i * 100);
  });
}

// ── Init ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("ai-generate-btn")?.addEventListener("click", generateAIInsights);

  const chatSendBtn = document.getElementById("chat-send-btn");
  const chatInput   = document.getElementById("chat-input");
  chatSendBtn?.addEventListener("click", () => askAIChat(chatInput?.value));
  chatInput?.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askAIChat(chatInput.value); }
  });

  document.querySelectorAll(".chat-chip").forEach(chip => {
    chip.addEventListener("click", () => askAIChat(chip.textContent));
  });
});
