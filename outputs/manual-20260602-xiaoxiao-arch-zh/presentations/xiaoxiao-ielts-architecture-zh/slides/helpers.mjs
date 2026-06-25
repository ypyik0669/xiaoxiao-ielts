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
    "section": "\u67b6\u6784\u603b\u89c8",
    "title": "\u5c0f\u5c0f\u96c5\u601d\u6280\u672f\u67b6\u6784\u56fe",
    "subtitle": "Vue 3 + Pinia + \u539f\u521b IELTS \u5185\u5bb9 + Supabase Auth/Postgres/RPC/Edge Functions + DeepSeek/Gemini \u8bc4\u5206\u3002",
    "stats": [
      [
        "\u5df2\u53d1\u73b0\u6587\u4ef6",
        "240",
        "\u901a\u8fc7 rg --files \u7edf\u8ba1\u7684\u4ed3\u5e93\u8868\u9762"
      ],
      [
        "TS/Vue \u6e90\u7801",
        "147",
        "\u524d\u7aef\u6e90\u7801\u4e0e\u6d4b\u8bd5\u662f\u4e3b\u8981\u5de5\u7a0b\u9762"
      ],
      [
        "\u6d4b\u8bd5\u6587\u4ef6",
        "45",
        "Vitest\u3001Vue Test Utils\u3001Playwright"
      ],
      [
        "SQL \u8fc1\u79fb",
        "21",
        "Supabase schema\u3001RLS\u3001RPC\u3001\u5ba1\u8ba1\u4fee\u590d"
      ]
    ]
  },
  {
    "kind": "stats",
    "theme": "light",
    "section": "\u4ed3\u5e93\u4e8b\u5b9e",
    "title": "\u8fd9\u4e2a repo \u5df2\u7ecf\u662f\u5b8c\u6574\u4ea7\u54c1\u9762\uff0c\u4e0d\u662f\u524d\u7aef scaffold\u3002",
    "subtitle": "\u5f53\u524d\u4ee3\u7801\u5305\u542b\u767b\u5f55\u3001\u4e91\u7aef\u79c1\u6709\u6570\u636e\u3001AI Edge Functions\u3001RLS \u8fc1\u79fb\u548c\u751f\u4ea7\u90e8\u7f72\u8bf4\u660e\u3002",
    "stats": [
      [
        "\u5df2\u53d1\u73b0\u6587\u4ef6",
        "240",
        "\u901a\u8fc7 rg --files \u7edf\u8ba1\u7684\u4ed3\u5e93\u8868\u9762"
      ],
      [
        "TS/Vue \u6e90\u7801",
        "147",
        "\u524d\u7aef\u6e90\u7801\u4e0e\u6d4b\u8bd5\u662f\u4e3b\u8981\u5de5\u7a0b\u9762"
      ],
      [
        "\u6d4b\u8bd5\u6587\u4ef6",
        "45",
        "Vitest\u3001Vue Test Utils\u3001Playwright"
      ],
      [
        "SQL \u8fc1\u79fb",
        "21",
        "Supabase schema\u3001RLS\u3001RPC\u3001\u5ba1\u8ba1\u4fee\u590d"
      ],
      [
        "\u542c\u529b\u97f3\u9891",
        "48",
        "public/audio/listening \u4e0b\u7684 MP3"
      ],
      [
        "\u4ee3\u7801/\u6587\u6863\u884c\u6570",
        "~28.6k",
        "\u6e90\u7801\u3001\u6587\u6863\u3001\u914d\u7f6e\u3001SQL\u3001\u51fd\u6570"
      ]
    ]
  },
  {
    "kind": "system",
    "theme": "dark",
    "section": "\u7cfb\u7edf",
    "title": "\u5b8c\u6574\u8fd0\u884c\u65f6\u62d3\u6251",
    "subtitle": "\u6d4f\u89c8\u5668\u8fd0\u884c\u65f6\u7ecf\u8fc7 stores \u548c services\uff0c\u518d\u8fdb\u5165 Supabase \u4e0e\u6a21\u578b providers\u3002",
    "nodes": [
      [
        "\u5b66\u4e60\u8005",
        "Browser"
      ],
      [
        "Vue app",
        "main\u3001App\u3001router\u3001pages"
      ],
      [
        "Pinia",
        "auth\u3001dashboard\u3001skills\u3001mockExam"
      ],
      [
        "Services",
        "data\u3001scoring\u3001content\u3001audio"
      ],
      [
        "Supabase",
        "Auth\u3001tables\u3001RPC\u3001Edge"
      ],
      [
        "Providers",
        "DeepSeek\u3001Gemini"
      ]
    ]
  },
  {
    "kind": "columns",
    "theme": "light",
    "section": "\u524d\u7aef",
    "title": "\u524d\u7aef\u6a21\u5757\u67b6\u6784",
    "subtitle": "Route pages \u8d34\u8fd1\u9886\u57df\u6d41\u7a0b\uff1bstores \u534f\u8c03\u670d\u52a1\u8fb9\u754c\u548c\u6301\u4e45\u5316\u3002",
    "columns": [
      [
        "\u5165\u53e3/shell",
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
    "section": "\u72b6\u6001",
    "title": "Pinia stores \u662f\u4ea7\u54c1\u72b6\u6001\u9aa8\u67b6\u3002",
    "subtitle": "\u9ad8\u5c42\u8c03\u7528\u5173\u7cfb\u662f route/page -> component -> store -> service\u3002",
    "columns": [
      [
        "\u8eab\u4efd\u4e0e\u8fdb\u5ea6",
        [
          "supabase-auth",
          "dashboard",
          "flashcard",
          "gamification"
        ]
      ],
      [
        "\u6280\u80fd\u6a21\u5757",
        [
          "listening",
          "reading",
          "writing",
          "speaking"
        ]
      ],
      [
        "\u6a21\u8003\u7f16\u6392",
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
    "section": "\u670d\u52a1",
    "title": "Services \u9694\u79bb\u6613\u53d8\u90e8\u5206\u548c\u5916\u90e8\u8fb9\u754c\u3002",
    "subtitle": "\u6570\u636e\u3001\u8bc4\u5206\u3001\u5185\u5bb9\u3001\u97f3\u9891\u3001i18n\u3001\u5956\u52b1\u548c\u672c\u5730\u8bca\u65ad\u90fd\u6709\u660e\u786e seam\u3002",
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
    "section": "AI \u8bc4\u5206",
    "title": "AI \u8bc4\u5206\u5fc5\u987b\u767b\u5f55\u3001claim quota\u3001\u8def\u7531 provider\u3001\u6821\u51c6\u5e76\u8bb0\u5f55\u3002",
    "subtitle": "\u5199\u4f5c\u7528 DeepSeek \u4e3b\u6a21\u578b\u548c Gemini \u5907\u7528\uff1b\u53e3\u8bed\u4f7f\u7528 Gemini audio\u3002",
    "steps": [
      [
        "\u5ba2\u6237\u7aef\u63d0\u4ea4",
        "essay \u6216 WAV/base64"
      ],
      [
        "Auth \u6821\u9a8c",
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
    "section": "\u6a21\u8003\u6d41\u7a0b",
    "title": "\u5ba2\u89c2\u9898\u8bc4\u5206\u548c\u5b8c\u6574\u6a21\u8003\u72ec\u7acb\u4f46\u534f\u540c\u3002",
    "subtitle": "L/R \u5ba2\u89c2\u9898\u5f00\u53d1\u73af\u5883\u53ef\u672c\u5730\u8bc4\u5206\uff1bmockExam \u534f\u8c03\u56db\u79d1\u3002",
    "steps": [
      [
        "Objective branch",
        "local dev or Edge Function"
      ],
      [
        "Normalize",
        "NFKC\u3001punctuation\u3001case"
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
    "section": "\u540e\u7aef",
    "title": "Supabase \u8d1f\u8d23\u8eab\u4efd\u3001\u79c1\u6709\u6570\u636e\u548c\u670d\u52a1\u7aef\u5f3a\u5236\u7ea6\u675f\u3002",
    "subtitle": "RLS \u4fdd\u62a4\u76f4\u63a5\u8868\u8bbf\u95ee\uff1bRPC \u548c Edge Functions \u5904\u7406\u654f\u611f\u5199\u5165\u3002",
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
    "section": "\u8fd0\u7ef4",
    "title": "\u5185\u5bb9\u3001\u90e8\u7f72\u548c\u6d4b\u8bd5\u8865\u5168\u8fd0\u884c\u56fe\u3002",
    "subtitle": "\u5e94\u7528\u5185\u7f6e\u539f\u521b/\u751f\u6210\u5185\u5bb9\uff0c\u5e76\u628a\u524d\u7aef env \u4e0e provider secrets \u5206\u5f00\u3002",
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
    "section": "\u8bbe\u8ba1\u51b3\u7b56",
    "title": "\u672a\u6765\u4fee\u6539\u9700\u8981\u4fdd\u7559\u8fd9\u4e9b\u67b6\u6784\u7ea6\u675f\u3002",
    "subtitle": "\u8fd9\u4e9b\u662f\u540e\u7eed\u8fed\u4ee3\u6700\u5bb9\u6613\u8e29\u9519\u7684\u5730\u65b9\u3002",
    "columns": [
      [
        "Auth/data",
        [
          "\u9ed8\u8ba4\u767b\u5f55\u4fdd\u62a4\uff1b\u53ea\u6709 /login \u516c\u5f00\u3002",
          "AI/\u4e91\u540c\u6b65\u8def\u5f84\u9700\u8981 Supabase \u914d\u7f6e\u3002",
          "\u5ba2\u89c2\u9898\uff1adev \u672c\u5730\uff0cprod \u8fdc\u7a0b\u3002",
          "\u5199\u4f5c DeepSeek \u4e3b\u7528\u3001Gemini \u5907\u7528\uff1b\u53e3\u8bed Gemini\u3002"
        ]
      ],
      [
        "Scoring/exam",
        [
          "AI \u9650\u5236\u7531\u670d\u52a1\u7aef claim_ai_request \u6267\u884c\u3002",
          "mockExam \u534f\u8c03\u56db\u79d1\u5e76\u4fdd\u5b58\u5feb\u7167\u3002",
          "session\u3001mock\u3001AI log\u3001\u5956\u52b1\u3001\u4fee\u590d\u8d70 RPC/grants\u3002"
        ]
      ],
      [
        "Content/deploy",
        [
          "\u5916\u90e8 IELTS \u8d44\u6e90\u53ea\u505a metadata/source index\u3002",
          "EdgeOne \u751f\u4ea7\u4f7f\u7528 hash routing\u3002",
          "README backend \u72b6\u6001\u5df2\u6ede\u540e\u3002"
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
    typeface: options.face || "Microsoft YaHei",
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
  text(ctx, slide, slideData.section, 78, 38, 420, 20, { size: 11, color: colors.muted, face: "Microsoft YaHei", bold: true });
  text(ctx, slide, String(index).padStart(2, "0"), 1150, 38, 60, 20, { size: 11, color: colors.muted, face: "Microsoft YaHei", align: "right" });
  rule(ctx, slide, 78, 68, 1124, colors.border);
  rule(ctx, slide, 78, 655, 1124, colors.border);
  text(ctx, slide, "\u5c0f\u5c0f\u96c5\u601d\u67b6\u6784\u56fe", 78, 670, 420, 20, { size: 10, color: colors.muted, face: "Microsoft YaHei" });
  text(ctx, slide, `${index} / ${total}`, 1120, 670, 82, 20, { size: 10, color: colors.muted, face: "Microsoft YaHei", align: "right" });
}

function headline(ctx, slide, slideData, colors, top = 96) {
  rule(ctx, slide, 78, top, 36, C.gold);
  text(ctx, slide, slideData.title, 78, top + 22, 880, 98, { size: 34, color: colors.fg, face: "Microsoft YaHei", bold: true });
  text(ctx, slide, slideData.subtitle || "", 78, top + 122, 860, 52, { size: 17, color: colors.muted, face: "Microsoft YaHei" });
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
    text(ctx, slide, item[1], left, y + 18, w, 55, { size: 46, color: C.gold, face: "Microsoft YaHei", bold: true });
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
    text(ctx, slide, item[1], left, top + 20, w, 48, { size: 39, color: C.gold, face: "Microsoft YaHei", bold: true });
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
    text(ctx, slide, column[0], left, top + 24, w, 34, { size: 22, color: colors.fg, face: "Microsoft YaHei", bold: true });
    let y = top + 76;
    column[1].slice(0, 6).forEach((item) => {
      text(ctx, slide, "-", left, y + 2, 20, 20, { size: 17, color: C.gold, face: "Microsoft YaHei" });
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
    text(ctx, slide, node[0], left + 14, top + 22, w - 28, 32, { size: 19, color: C.gold, face: "Microsoft YaHei", bold: true });
    text(ctx, slide, node[1], left + 14, top + 67, w - 28, 54, { size: 12.5, color: colors.fg });
    if (i < nodes.length - 1) {
      text(ctx, slide, "\u2192", left + w + 1, top + 62, gap, 30, { size: 16, color: C.gold, face: "Microsoft YaHei", align: "center" });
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
    text(ctx, slide, String(i + 1).padStart(2, "0"), left, top + 22, 72, 44, { size: 34, color: C.gold, face: "Microsoft YaHei", bold: true });
    text(ctx, slide, step[0], left + 78, top + 26, w - 78, 28, { size: 18, color: colors.fg, face: "Microsoft YaHei", bold: true });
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
    text(ctx, slide, slideData.title, 78, 190, 900, 154, { size: 50, color: colors.fg, face: "Microsoft YaHei", bold: true });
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
