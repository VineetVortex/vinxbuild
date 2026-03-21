const npsData = {
    summary2025_2026: "The Net Promoter Score survey was conducted across all five schools of Manav Rachna University in both 2025 and 2026. Overall NPS improved from -23.50 in 2025 to -19.90 in 2026 — a gain of ~3.6 points. While promoters rose from 24.07% to 25.96% and detractors dropped from 47.57% to 45.86%, a large base of dissatisfied students (>45%) continues to signal institutional challenges. Key areas requiring urgent attention include digital infrastructure, parking management, placement diversity, and the rigid attendance framework.",
    insights: [
        "School of Sciences is the sole positive NPS performer — rising from +15.22 in 2025 to +20.75 in 2026 — serving as an internal benchmark.",
        "School of Engineering achieved the largest single-year gain (+9.85 pts), driven by improvements in student engagement and lab quality.",
        "School of Education & Humanities suffered the steepest decline (–16.3 pts), moving from near-neutral to strongly negative territory.",
        "School of Law remains persistently negative at around –25 across both years, signalling deeply entrenched structural issues.",
        "Across SOE, ECE department emerged as the star performer with NPS of +17.31 in 2026 while CSE sits at –27.90, needing urgent intervention.",
        "Digital Platforms (ERP, Wi-Fi, Student Portal) hold the worst service-level NPS at –33.93 across all 2608 respondents.",
        "Despite large numbers, ~28% Passives represent a significant conversion opportunity — each 5% converted to Promoters can raise university NPS by ~5 points."
    ],
    suggestions: [
        "Immediate IT infrastructure overhaul: Fix ERP portal stability, resolve campus-wide Wi-Fi dead zones, and upgrade computing labs — targeting the –33.93 ERP/Wi-Fi NPS.",
        "Revise the attendance policy from a rigid 75–90% mandate to a flexible credit-based model that accounts for internships, competitions, and commutes.",
        "Expand placement cell scope: move beyond sales & marketing companies by onboarding FMCG, core engineering, legal, and consulting sector firms.",
        "Introduce a structured 'Passive to Promoter' conversion programme — targeted counselling sessions, mentorship enhancements, and quick-win campus fixes.",
        "Standardise and improve washroom hygiene, classroom furniture, and canteen quality across all schools — high-frequency pain points in student feedback.",
        "Establish a transparent, real-time 'Student Concern Tracker' so management can be held accountable for resolution timelines.",
        "Launch school-specific NPS improvement task forces, especially for SOL and SOEdu which show stagnation or decline."
    ],
    analysis2025: "In 2025, the university-wide NPS measured at -23.50, with 2400+ respondents. Detractors comprised a disproportionate 47.57% of the population — nearly half the student body. The School of Engineering recorded its lowest NPS at -29.38, primarily due to crowded labs, strict attendance enforcement, and early morning class schedules. The School of Business stood at -25.60, burdened by poor parking and limited placement diversity. The only hopeful signal came from the School of Sciences (+15.22) and, to a lesser degree, School of Education (+3.33 before its 2026 decline). The year presented a clear mandate: prioritise digital infrastructure, placement quality, and basic campus amenities.",
    analysis2026: "In 2026, the survey expanded to 2608 respondents across all five schools, yielding an NPS of -19.90. Improvement was visible — though fragile. The School of Engineering rose to -19.53, the biggest mover, while the School of Sciences climbed further to +20.75. However, school of Education & Humanities saw a catastrophic decline to -19.61, driven by rushed curriculum pace, unresolved faculty quality concerns, and failed event management. Digital service dissatisfaction remained the university's single largest systemic concern (ERP NPS: -33.93). The 'Passives' cohort at 28.18% presents the most actionable path forward: with targeted interventions, a significant portion can be converted to Promoters in the next survey cycle.",
    years: {
        "2025": {
            overall: { promoters: 24.07, passives: 28.36, detractors: 47.57, nps: -23.50 },
            schools: {
                SOL:   { promoters: 115, detractors: 237, passives: 138, nps: -25.63 },
                SOB:   { promoters: 108, detractors: 225, passives: 131, nps: -25.60 },
                SOEdu: { promoters: 89,  detractors: 98,  passives: 120, nps: -3.33  },
                SOE:   { promoters: 252, detractors: 604, passives: 428, nps: -29.38 },
                SOS:   { promoters: 36,  detractors: 22,  passives: 52,  nps: 15.22  }
            },
            departments_SOE: {
                CSE: { nps: -35.06 },
                ECE: { nps: -2.47  },
                ME:  { nps: 43.64  },
                R_AI:{ nps: null   }
            }
        },
        "2026": {
            overall: { promoters: 25.96, passives: 28.18, detractors: 45.86, nps: -19.90 },
            schools: {
                SOL:   { promoters: 127, passives: 113, detractors: 250, nps: -25.10 },
                SOB:   { promoters: 108, passives: 100, detractors: 191, nps: -20.80 },
                SOEdu: { promoters: 57,  passives: 91,  detractors: 107, nps: -19.61 },
                SOE:   { promoters: 360, passives: 417, detractors: 636, nps: -19.53 },
                SOS:   { promoters: 25,  passives: 14,  detractors: 14,  nps: 20.75  }
            },
            departments_SOE: {
                CSE: { nps: -27.90 },
                ECE: { nps: 17.31  },
                ME:  { nps: -1.15  },
                R_AI:{ nps: -4.82  }
            }
        }
    },
    programs: {
        SOL:   ["UG (LLB)", "PG (LLM)", "PHD"],
        SOB:   ["UG (BBA)", "PG (MBA)", "PHD"],
        SOEdu: ["UG (B.Ed)", "PG (M.Ed)", "PHD"],
        SOE:   ["UG (B.Tech)", "PG (M.Tech)", "PHD"]
    }
};
