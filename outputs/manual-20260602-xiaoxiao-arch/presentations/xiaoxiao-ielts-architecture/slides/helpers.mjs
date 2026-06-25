export const C = {
  navy: "#1C2644",
  navyAlt: "#232F55",
  cream: "#F0ECE3",
  creamAlt: "#E6E0D4",
  warm: "#E2DCD0",
  mutedDark: "#8A96A8",
  ink: "#1A2030",
  muted: "#5A6270",
  gold: "#C8A870",
  border: "#2E3D5C",
  borderLight: "#CAC4B4",
};

export const deck = [
  {
    "kind": "cover",
    "theme": "dark",
    "section": "ARCHITECTURE",
    "title": "Xiaoxiao IELTS Architecture Map",
    "subtitle": "Vue 3 + Pinia + original IELTS content + Supabase Auth/Postgres/RPC/Edge Functions + DeepSeek/Gemini scoring.",
    "stats": [
      [
        "Tracked files",
        "240",
        "repo surface discovered by rg --files"
      ],
      [
        "TS/Vue source",
        "147",
        "frontend source and tests dominate the app"
      ],
      [
        "Unit/e2e tests",
        "45",
        "Vitest, Vue Test Utils, Playwright"
      ],
      [
        "SQL migrations",
        "21",
        "Supabase schema, RLS, RPC, audit repairs"
      ]
    ]
  },
  {
    "kind": "stats",
    "theme": "light",
    "section": "REPO FACTS",
    "title": "The repo is a full product surface, not a frontend-only scaffold.",
    "subtitle": "The current code includes authenticated cloud data, AI Edge Functions, RLS migrations, and production deployment notes.",
    "stats": [
      [
        "Tracked files",
        "240",
        "repo surface discovered by rg --files"
      ],
      [
        "TS/Vue source",
        "147",
        "frontend source and tests dominate the app"
      ],
      [
        "Unit/e2e tests",
        "45",
        "Vitest, Vue Test Utils, Playwright"
      ],
      [
        "SQL migrations",
        "21",
        "Supabase schema, RLS, RPC, audit repairs"
      ],
      [
        "Listening audio",
        "48",
        "MP3 assets under public/audio/listening"
      ],
      [
        "Measured lines",
        "~28.6k",
        "source, docs, config, SQL, functions"
      ]
    ]
  },
  {
    "kind": "system",
    "theme": "dark",
    "section": "SYSTEM",
    "title": "Complete runtime topology",
    "subtitle": "Browser runtime moves through stores and services before crossing into Supabase and model providers.",
    "nodes": [
      [
        "Learner",
        "Browser"
      ],
      [
        "Vue app",
        "main, App, router, pages"
      ],
      [
        "Pinia",
        "auth, dashboard, skills, mockExam"
      ],
      [
        "Services",
        "data, scoring, content, audio"
      ],
      [
        "Supabase",
        "Auth, tables, RPC, Edge"
      ],
      [
        "Providers",
        "DeepSeek, Gemini"
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "light",
    "section": "FRONTEND",
    "title": "Frontend module architecture",
    "subtitle": "Route pages stay close to domain workflows; stores coordinate service boundaries and persistence.",
    "columns": [
      [
        "Entry/shell",
        [
          "main.ts",
          "App.vue",
          "router/index.ts",
          "SidebarNav + BottomNav"
        ]
      ],
      [
        "Pages",
        [
          "dashboard",
          "diagnostic",
          "plan/library",
          "L/R/W/S",
          "mock-tests/review"
        ]
      ],
      [
        "Components",
        [
          "audio player",
          "exam answer sheet",
          "rubric panels",
          "recorder",
          "gamification widgets"
        ]
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "dark",
    "section": "STATE",
    "title": "Pinia stores are the product's state backbone.",
    "subtitle": "The high-level contract is route/page -> component -> store -> service.",
    "columns": [
      [
        "Identity + progress",
        [
          "supabase-auth",
          "dashboard",
          "flashcard",
          "gamification"
        ]
      ],
      [
        "Skill modules",
        [
          "listening",
          "reading",
          "writing",
          "speaking"
        ]
      ],
      [
        "Exam orchestration",
        [
          "mockExam",
          "L -> R -> W -> S",
          "snapshot/restore",
          "draft result submit"
        ]
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "light",
    "section": "SERVICES",
    "title": "Services isolate volatility and external boundaries.",
    "subtitle": "Data, scoring, content, audio, i18n, rewards, and local diagnostics have explicit seams.",
    "columns": [
      [
        "Data",
        [
          "dataService",
          "Supabase client",
          "profile/progress",
          "attempt/session stats"
        ]
      ],
      [
        "Scoring",
        [
          "scoring.ts",
          "speakingScoring.ts",
          "objectiveAnswerKeys",
          "diagnosticScoring"
        ]
      ],
      [
        "Runtime utilities",
        [
          "contentLibrary",
          "privateStudyPlan",
          "media/audio",
          "i18n/theme/rewards"
        ]
      ]
    ]
  },
  {
    "kind": "flow",
    "theme": "dark",
    "section": "AI SCORING",
    "title": "AI scoring is signed, quota-claimed, provider-routed, calibrated, and logged.",
    "subtitle": "Writing uses DeepSeek primary plus Gemini fallback; speaking uses Gemini audio.",
    "steps": [
      [
        "Client submit",
        "essay or WAV/base64"
      ],
      [
        "Auth verify",
        "Supabase bearer token"
      ],
      [
        "Quota claim",
        "claim_ai_request RPC"
      ],
      [
        "Provider call",
        "DeepSeek / Gemini"
      ],
      [
        "Calibration",
        "@ielts/scoring caps"
      ],
      [
        "Finish log",
        "finish_ai_request RPC"
      ]
    ]
  },
  {
    "kind": "flow",
    "theme": "light",
    "section": "EXAM FLOW",
    "title": "Objective scoring and full mock flows are separate but coordinated.",
    "subtitle": "Objective L/R scoring can run locally in dev; mockExam coordinates all four skills.",
    "steps": [
      [
        "Objective branch",
        "local dev or Edge Function"
      ],
      [
        "Normalize",
        "NFKC, punctuation, case"
      ],
      [
        "Mock start",
        "configure L/R/W/S stores"
      ],
      [
        "Progression",
        "L -> R -> W -> S"
      ],
      [
        "Snapshot",
        "persist active module"
      ],
      [
        "Submit",
        "mock bands + weaknesses"
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "dark",
    "section": "BACKEND",
    "title": "Supabase owns identity, private data, and server-side enforcement.",
    "subtitle": "RLS protects direct tables while RPCs and Edge Functions own sensitive writes.",
    "columns": [
      [
        "Tables",
        [
          "private_profiles",
          "daily_progress",
          "error_logs",
          "study_sessions",
          "writing_attempts"
        ]
      ],
      [
        "More tables",
        [
          "flashcards",
          "speaking_attempts",
          "ai_request_logs",
          "mock_results",
          "cash_reward_claims",
          "streak_repairs"
        ]
      ],
      [
        "RPC/functions",
        [
          "record_study_session",
          "get_learning_stats",
          "claim/finish_ai_request",
          "score-writing / speaking",
          "ielts-objective / health"
        ]
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "light",
    "section": "OPS",
    "title": "Content, deployment, and tests complete the operating picture.",
    "subtitle": "The app ships original/generated content and keeps frontend env separate from provider secrets.",
    "columns": [
      [
        "Content",
        [
          "src/content modules",
          "source registry",
          "48 MP3 assets",
          "800 vocab chunks"
        ]
      ],
      [
        "Deployment",
        [
          "EdgeOne/Vercel",
          "hash routing default",
          "Supabase Edge secrets",
          "static dist output"
        ]
      ],
      [
        "Validation",
        [
          "vue-tsc",
          "Vitest",
          "Playwright",
          "Vite build",
          "AI eval harness"
        ]
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "dark",
    "section": "DECISIONS",
    "title": "The architecture has non-obvious constraints to preserve.",
    "subtitle": "These are the decisions most likely to matter during future edits.",
    "columns": [
      [
        "Auth/data",
        [
          "The app is auth-protected by default. Only /login is publicOnly.",
          "Supabase config can be absent, but AI/cloud paths fail explicitly when required.",
          "Objective scoring is local in dev and remote through ielts-objective in production.",
          "Writing scoring has provider redundancy; speaking is Gemini audio-only."
        ]
      ],
      [
        "Scoring/exam",
        [
          "AI throttling is enforced server-side through claim_ai_request.",
          "mockExam is the cross-store coordinator and persists interrupted module snapshots.",
          "Study sessions, mock results, AI logs, rewards, and repairs are moved behind RPCs/grants."
        ]
      ],
      [
        "Content/deploy",
        [
          "External IELTS sources are metadata-only unless licensing allows copying.",
          "Hash routing is the intended EdgeOne production mode.",
          "README backend-status prose is stale relative to the current Supabase implementation."
        ]
      ]
    ]
  }
];

function text(ctx, slide, value, left, top, width, height, options = {}) {
  return ctx.addText(slide, {
    text: value,
    left, top, width, height,
    fontSize: options.size || 22,
    color: options.color || C.ink,
    bold: Boolean(options.bold),
    typeface: options.face || "Aptos",
    align: options.align || "left",
    valign: options.valign || "top",
    insets: options.insets || { left: 0, right: 0, top: 0, bottom: 0 },
  });
}

function rect(ctx, slide, left, top, width, height, fill, lineFill = "#00000000", lineWidth = 0) {
  return ctx.addShape(slide, {
    left, top, width, height,
    fill,
    line: { style: "solid", fill: lineFill, width: lineWidth },
  });
}

function rule(ctx, slide, left, top, width, color) {
  rect(ctx, slide, left, top, width, 1.5, color);
}

function themeColors(theme) {
  const dark = theme === "dark";
  return {
    bg: dark ? C.navy : C.cream,
    bg2: dark ? C.navyAlt : C.creamAlt,
    fg: dark ? C.warm : C.ink,
    muted: dark ? C.mutedDark : C.muted,
    border: dark ? C.border : C.borderLight,
    dark,
  };
}

function background(ctx, slide, colors) {
  rect(ctx, slide, 0, 0, ctx.W, ctx.H, colors.bg);
  if (colors.dark) {
    for (let x = 0; x < ctx.W; x += 80) rect(ctx, slide, x, 0, 1, ctx.H, "#24304f");
    for (let y = 0; y < ctx.H; y += 80) rect(ctx, slide, 0, y, ctx.W, 1, "#24304f");
  }
}

function chrome(ctx, slide, slideData, index, total, colors) {
  text(ctx, slide, slideData.section, 78, 38, 420, 20, { size: 11, color: colors.muted, face: "Consolas", bold: true });
  text(ctx, slide, String(index).padStart(2, "0"), 1150, 38, 60, 20, { size: 11, color: colors.muted, face: "Consolas", align: "right" });
  rule(ctx, slide, 78, 68, 1124, colors.border);
  rule(ctx, slide, 78, 655, 1124, colors.border);
  text(ctx, slide, "Xiaoxiao IELTS architecture", 78, 670, 420, 20, { size: 10, color: colors.muted, face: "Consolas" });
  text(ctx, slide, `${index} / ${total}`, 1120, 670, 82, 20, { size: 10, color: colors.muted, face: "Consolas", align: "right" });
}

function headline(ctx, slide, slideData, colors, top = 96) {
  rule(ctx, slide, 78, top, 36, C.gold);
  text(ctx, slide, slideData.title, 78, top + 22, 880, 98, { size: 34, color: colors.fg, face: "Georgia", bold: true });
  text(ctx, slide, slideData.subtitle || "", 78, top + 122, 860, 52, { size: 17, color: colors.muted, face: "Aptos" });
}

function renderStats(ctx, slide, stats, colors, top = 255) {
  const columns = 3;
  const gap = 28;
  const w = (1124 - gap * (columns - 1)) / columns;
  stats.forEach((item, i) => {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const left = 78 + col * (w + gap);
    const y = top + row * 160;
    rule(ctx, slide, left, y, w, colors.border);
    text(ctx, slide, item[1], left, y + 18, w, 55, { size: 46, color: C.gold, face: "Georgia", bold: true });
    text(ctx, slide, item[0], left, y + 78, w, 28, { size: 17, color: colors.fg, bold: true });
    text(ctx, slide, item[2], left, y + 108, w, 40, { size: 12, color: colors.muted });
  });
}

function renderCoverStats(ctx, slide, stats, colors) {
  const columns = 4;
  const gap = 26;
  const w = (1124 - gap * (columns - 1)) / columns;
  stats.forEach((item, i) => {
    const left = 78 + i * (w + gap);
    const top = 488;
    rule(ctx, slide, left, top, w, colors.border);
    text(ctx, slide, item[1], left, top + 20, w, 48, { size: 39, color: C.gold, face: "Georgia", bold: true });
    text(ctx, slide, item[0], left, top + 76, w, 24, { size: 14, color: colors.fg, bold: true });
    text(ctx, slide, item[2], left, top + 104, w, 44, { size: 10.5, color: colors.muted });
  });
}

function renderColumns(ctx, slide, columns, colors) {
  const gap = 34;
  const w = (1124 - gap * (columns.length - 1)) / columns.length;
  columns.forEach((column, i) => {
    const left = 78 + i * (w + gap);
    const top = 282;
    rule(ctx, slide, left, top, w, C.gold);
    text(ctx, slide, column[0], left, top + 24, w, 34, { size: 22, color: colors.fg, face: "Georgia", bold: true });
    let y = top + 76;
    column[1].slice(0, 6).forEach((item) => {
      text(ctx, slide, "-", left, y + 2, 20, 20, { size: 17, color: C.gold, face: "Consolas" });
      text(ctx, slide, item, left + 28, y, w - 28, 34, { size: 14, color: colors.fg });
      y += 41;
    });
  });
}

function renderSystem(ctx, slide, nodes, colors) {
  const gap = 18;
  const w = 154;
  const top = 305;
  nodes.forEach((node, i) => {
    const left = 78 + i * (w + gap);
    rect(ctx, slide, left, top, w, 150, colors.dark ? C.navyAlt : "#ffffff", C.gold, 1.5);
    text(ctx, slide, node[0], left + 14, top + 22, w - 28, 32, { size: 19, color: C.gold, face: "Georgia", bold: true });
    text(ctx, slide, node[1], left + 14, top + 67, w - 28, 54, { size: 12.5, color: colors.fg });
    if (i < nodes.length - 1) {
      text(ctx, slide, "->", left + w + 1, top + 62, gap, 30, { size: 16, color: C.gold, face: "Consolas", align: "center" });
    }
  });
}

function renderFlow(ctx, slide, steps, colors) {
  const columns = 3;
  const gap = 32;
  const w = (1124 - gap * 2) / 3;
  steps.forEach((step, i) => {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const left = 78 + col * (w + gap);
    const top = 270 + row * 165;
    rule(ctx, slide, left, top, w, C.gold);
    text(ctx, slide, String(i + 1).padStart(2, "0"), left, top + 22, 72, 44, { size: 34, color: C.gold, face: "Georgia", bold: true });
    text(ctx, slide, step[0], left + 78, top + 26, w - 78, 28, { size: 18, color: colors.fg, face: "Georgia", bold: true });
    text(ctx, slide, step[1], left + 78, top + 62, w - 78, 54, { size: 13, color: colors.muted });
  });
}

export async function renderArchSlide(presentation, ctx, slideData, index, total) {
  const slide = presentation.slides.add();
  const colors = themeColors(slideData.theme);
  background(ctx, slide, colors);
  chrome(ctx, slide, slideData, index, total, colors);
  if (slideData.kind === "cover") {
    rule(ctx, slide, 78, 155, 48, C.gold);
    text(ctx, slide, slideData.title, 78, 190, 900, 154, { size: 50, color: colors.fg, face: "Georgia", bold: true });
    text(ctx, slide, slideData.subtitle, 82, 360, 880, 65, { size: 19, color: colors.muted });
    renderCoverStats(ctx, slide, slideData.stats, colors);
    return slide;
  }
  headline(ctx, slide, slideData, colors);
  if (slideData.kind === "stats") renderStats(ctx, slide, slideData.stats, colors, 270);
  if (slideData.kind === "system") renderSystem(ctx, slide, slideData.nodes, colors);
  if (slideData.kind === "columns") renderColumns(ctx, slide, slideData.columns, colors);
  if (slideData.kind === "flow") renderFlow(ctx, slide, slideData.steps, colors);
  return slide;
}
