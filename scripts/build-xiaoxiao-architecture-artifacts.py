from __future__ import annotations

import json
import math
import re
import textwrap
from datetime import date
from html import escape
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SOURCE_MD = ROOT / "docs" / "code-map" / "xiaoxiao-ielts-architecture.md"
OUT_ROOT = ROOT / "outputs" / "manual-20260602-xiaoxiao-arch"
DOC_DIR = OUT_ROOT / "documents"
HTML_DIR = OUT_ROOT / "frontend-slides" / "xiaoxiao-ielts-architecture"
PRES_DIR = OUT_ROOT / "presentations" / "xiaoxiao-ielts-architecture"
SLIDES_DIR = PRES_DIR / "slides"
ASSET_DIR = OUT_ROOT / "assets"
QA_DIR = PRES_DIR / "qa"
PLAN_DIR = PRES_DIR / "plan"

GENERATED_DATE = date(2026, 6, 2).isoformat()
HTML_FOOTER = "Xiaoxiao IELTS architecture"
PPT_FOOTER = "Xiaoxiao IELTS architecture"
PPT_TITLE_FACE = "Georgia"
PPT_BODY_FACE = "Aptos"
PPT_MONO_FACE = "Consolas"
PPT_ARROW_TEXT = "->"

COLORS = {
    "navy": "#1C2644",
    "navy_alt": "#232F55",
    "cream": "#F0ECE3",
    "cream_alt": "#E6E0D4",
    "ink": "#1A2030",
    "muted": "#5A6270",
    "warm": "#E2DCD0",
    "muted_dark": "#8A96A8",
    "gold": "#C8A870",
    "border": "#2E3D5C",
    "border_light": "#CAC4B4",
    "blue": "#2E74B5",
    "blue_dark": "#1F4D78",
}

FACTS = [
    ("Tracked files", "240", "repo surface discovered by rg --files"),
    ("TS/Vue source", "147", "frontend source and tests dominate the app"),
    ("Unit/e2e tests", "45", "Vitest, Vue Test Utils, Playwright"),
    ("SQL migrations", "21", "Supabase schema, RLS, RPC, audit repairs"),
    ("Listening audio", "48", "MP3 assets under public/audio/listening"),
    ("Measured lines", "~28.6k", "source, docs, config, SQL, functions"),
]

ROUTES = [
    ("/login", "pages/login.vue", "publicOnly", "email sign in/up"),
    ("/", "pages/index.vue", "requiresAuth", "daily dashboard"),
    ("/diagnostic", "pages/diagnostic.vue", "requiresAuth", "baseline diagnostic"),
    ("/plan", "pages/plan.vue", "requiresAuth", "study plan"),
    ("/library", "pages/library.vue", "requiresAuth", "content library"),
    ("/listening", "pages/listening.vue", "requiresAuth", "listening module"),
    ("/reading", "pages/reading.vue", "requiresAuth", "reading module"),
    ("/writing", "pages/writing.vue", "requiresAuth", "writing module"),
    ("/speaking", "pages/speaking.vue", "requiresAuth", "speaking module"),
    ("/mock-tests", "pages/mock-tests.vue", "requiresAuth", "full IELTS mock"),
    ("/review", "pages/review.vue", "requiresAuth", "error review"),
    ("/flashcards", "pages/flashcards.vue", "requiresAuth", "SRS deck"),
    ("/coach", "pages/coach.vue", "requiresAuth", "coach summary"),
    ("/settings", "pages/settings.vue", "requiresAuth", "profile, locale, AI health"),
    ("/profile", "pages/profile.vue", "requiresAuth", "learner progress"),
    ("/streak-repair", "pages/streak-repair.vue", "requiresAuth", "streak repair"),
]

STORES = [
    ("supabase-auth", "session, user, init state", "getSession, auth listener, sign in/up/out"),
    ("dashboard", "private profile, tasks, errors, sync error", "profile/progress/error cloud sync"),
    ("flashcard", "cards, due queue, session progress", "SRS update, fetch/save flashcards"),
    ("gamification", "XP, streak, badges, rewards, repairs", "learning stats, reward/repair RPCs"),
    ("listening", "section, playback, answers", "practice/mock listening state"),
    ("reading", "passage, timer, answers", "practice/mock reading state"),
    ("writing", "prompt, drafts, timer, rubric", "AI scoring, attempts, sessions, errors"),
    ("speaking", "cue, recording, transcript, rubric", "audio scoring, attempts, sessions"),
    ("mockExam", "module order, snapshots, score entry", "cross-skill orchestration"),
]

SERVICES = [
    ("dataService", "single Supabase table/RPC adapter"),
    ("scoring.ts", "writing Edge Function client and response validation"),
    ("speakingScoring.ts", "WAV/base64 conversion and speaking Edge Function client"),
    ("objectiveAnswerKeys", "dev local answer keys, prod remote objective scoring"),
    ("contentLibrary", "local practice pools and source registry"),
    ("privateStudyPlan", "profile normalization and daily task generation"),
    ("diagnosticScoring", "local conservative baseline estimate"),
    ("audio/media services", "recording, playback, speech synthesis, encoding"),
    ("UX utilities", "i18n, theme, remember-me, debug, analytics"),
    ("motivation utilities", "spaced repetition, reward milestones, streak puzzle"),
]

TABLES = [
    ("private_profiles", "learner profile and target bands", "owner RLS"),
    ("daily_progress", "completed daily task IDs", "owner RLS"),
    ("error_logs", "skill review/error records", "owner RLS"),
    ("study_sessions", "duration and XP events", "RPC-gated insert"),
    ("writing_attempts", "writing drafts and rubric result", "owner RLS"),
    ("flashcards", "user-scoped SRS cards", "owner RLS"),
    ("speaking_attempts", "recording metadata, transcript, rubric", "owner RLS"),
    ("ai_request_logs", "quota, status, latency, provider/model", "service-role RPC writes"),
    ("mock_results", "completed mock scores and weaknesses", "RPC-gated insert"),
    ("cash_reward_claims", "claimed streak rewards", "RPC-gated insert"),
    ("streak_repairs", "one-day repair records", "RPC-gated insert"),
]

RPCS = [
    ("record_study_session", "idempotent authenticated study-session insert"),
    ("record_mock_result", "mock result insert plus session side effect"),
    ("get_learning_stats", "aggregate XP, streaks, attempts, rewards, repairs"),
    ("claim_ai_request", "daily limit, cooldown, duplicate guard"),
    ("finish_ai_request", "final AI status, latency, error logging"),
    ("record_reward_claim", "validated cash reward claim insert"),
    ("record_streak_repair", "yesterday-only streak repair insert"),
    ("is_valid_ielts_scores", "SQL score-shape guard"),
]

EDGE_FUNCTIONS = [
    ("score-writing", "DeepSeek primary, Gemini fallback, writing calibrator"),
    ("score-speaking", "Gemini native audio, transcript/rubric, speaking calibrator"),
    ("ielts-objective", "server-side listening/reading answer-key scoring"),
    ("ai-health", "signed-in Gemini health check and request log"),
]

GOTCHAS = [
    "The app is auth-protected by default. Only /login is publicOnly.",
    "Supabase config can be absent, but AI/cloud paths fail explicitly when required.",
    "Objective scoring is local in dev and remote through ielts-objective in production.",
    "Writing scoring has provider redundancy; speaking is Gemini audio-only.",
    "AI throttling is enforced server-side through claim_ai_request.",
    "mockExam is the cross-store coordinator and persists interrupted module snapshots.",
    "Study sessions, mock results, AI logs, rewards, and repairs are moved behind RPCs/grants.",
    "External IELTS sources are metadata-only unless licensing allows copying.",
    "Hash routing is the intended EdgeOne production mode.",
    "README backend-status prose is stale relative to the current Supabase implementation.",
]


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        Path("C:/Windows/Fonts/msyhbd.ttc" if bold else "C:/Windows/Fonts/msyh.ttc"),
        Path("C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"),
        Path("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size=size)
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, max_width: int, font_obj) -> list[str]:
    words = text.split()
    lines: list[str] = []
    line = ""
    for word in words:
        candidate = f"{line} {word}".strip()
        width = draw.textbbox((0, 0), candidate, font=font_obj)[2]
        if width <= max_width or not line:
            line = candidate
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def draw_box(
    draw: ImageDraw.ImageDraw,
    box: tuple[int, int, int, int],
    title: str,
    body: list[str],
    *,
    fill: str,
    outline: str,
    title_color: str,
    body_color: str,
    title_size: int = 26,
    body_size: int = 18,
) -> None:
    x1, y1, x2, y2 = box
    draw.rounded_rectangle(box, radius=8, fill=hex_to_rgb(fill), outline=hex_to_rgb(outline), width=2)
    title_font = font(title_size, True)
    body_font = font(body_size)
    draw.text((x1 + 22, y1 + 16), title, fill=hex_to_rgb(title_color), font=title_font)
    y = y1 + 56
    for item in body:
        for line in wrap_text(draw, item, x2 - x1 - 44, body_font):
            draw.text((x1 + 22, y), line, fill=hex_to_rgb(body_color), font=body_font)
            y += body_size + 8
        y += 6


def arrow(draw: ImageDraw.ImageDraw, start: tuple[int, int], end: tuple[int, int], color: str) -> None:
    draw.line([start, end], fill=hex_to_rgb(color), width=4)
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    length = 18
    spread = 0.52
    points = [
        end,
        (int(end[0] - length * math.cos(angle - spread)), int(end[1] - length * math.sin(angle - spread))),
        (int(end[0] - length * math.cos(angle + spread)), int(end[1] - length * math.sin(angle + spread))),
    ]
    draw.polygon(points, fill=hex_to_rgb(color))


def create_architecture_png(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (1800, 1080), hex_to_rgb(COLORS["cream"]))
    draw = ImageDraw.Draw(image)
    title_font = font(46, True)
    label_font = font(20, True)

    draw.rectangle((0, 0, 1800, 118), fill=hex_to_rgb(COLORS["navy"]))
    draw.text((70, 34), "Xiaoxiao IELTS - Complete System Architecture", fill=hex_to_rgb(COLORS["warm"]), font=title_font)
    draw.text((70, 86), "Vue + Pinia + local IELTS content + Supabase Auth/Postgres/RPC/Edge Functions + AI providers", fill=hex_to_rgb(COLORS["muted_dark"]), font=label_font)

    draw_box(draw, (70, 180, 300, 310), "Learner", ["Browser user", "Authenticated app shell"], fill="#FFFFFF", outline=COLORS["border_light"], title_color=COLORS["ink"], body_color=COLORS["muted"])
    draw_box(draw, (390, 150, 860, 390), "Frontend: Vue 3 + Vite", ["main.ts bootstraps Pinia, router, auth", "App.vue switches login shell vs app shell", "16 auth-protected routes plus /login", "pages and components render study workflows"], fill="#FFFFFF", outline=COLORS["gold"], title_color=COLORS["ink"], body_color=COLORS["muted"])
    draw_box(draw, (390, 450, 860, 720), "Client state: Pinia stores", ["auth, dashboard, flashcard, gamification", "listening, reading, writing, speaking", "mockExam coordinates full IELTS mock", "localStorage snapshots and cloud sync"], fill="#FFFFFF", outline=COLORS["border_light"], title_color=COLORS["ink"], body_color=COLORS["muted"])
    draw_box(draw, (930, 150, 1260, 390), "Services", ["dataService Supabase adapter", "AI scoring clients", "objective answer keys", "content library and daily plan", "audio, i18n, theme, rewards"], fill=COLORS["navy"], outline=COLORS["border"], title_color=COLORS["gold"], body_color=COLORS["warm"])
    draw_box(draw, (930, 450, 1260, 720), "Local content/assets", ["writing, speaking, reading, listening modules", "local answer keys", "800 vocabulary chunks", "48 listening MP3 files"], fill=COLORS["navy_alt"], outline=COLORS["border"], title_color=COLORS["gold"], body_color=COLORS["warm"])
    draw_box(draw, (1330, 150, 1715, 720), "Supabase backend", ["Auth email/password sessions", "11 core user tables with RLS", "RPCs for sessions, stats, AI quota, rewards", "Edge Functions: writing, speaking, objective, health", "Service-role writes only inside functions/RPCs"], fill="#FFFFFF", outline=COLORS["gold"], title_color=COLORS["ink"], body_color=COLORS["muted"])
    draw_box(draw, (1330, 790, 1715, 960), "External providers", ["DeepSeek: writing primary", "Gemini: writing fallback, speaking, health"], fill=COLORS["navy"], outline=COLORS["border"], title_color=COLORS["gold"], body_color=COLORS["warm"])
    draw_box(draw, (390, 790, 1260, 960), "Tooling and deployment", ["Vitest, Vue Test Utils, happy-dom, Playwright, vue-tsc, Vite build", "EdgeOne/Vercel static hosting; hash routing for EdgeOne; Supabase keeps secrets"], fill="#FFFFFF", outline=COLORS["border_light"], title_color=COLORS["ink"], body_color=COLORS["muted"], title_size=24)

    arrow(draw, (300, 245), (390, 245), COLORS["gold"])
    arrow(draw, (625, 390), (625, 450), COLORS["gold"])
    arrow(draw, (860, 260), (930, 260), COLORS["gold"])
    arrow(draw, (1095, 390), (1095, 450), COLORS["gold"])
    arrow(draw, (1260, 265), (1330, 265), COLORS["gold"])
    arrow(draw, (1520, 720), (1520, 790), COLORS["gold"])
    arrow(draw, (825, 720), (825, 790), COLORS["gold"])
    image.save(path)


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill.lstrip("#"))
    tc_pr.append(shd)


def set_cell_margin(cell, top=80, start=120, bottom=80, end=120) -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_width(table, widths: list[float]) -> None:
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    width_dxa = [int(round(width * 1440)) for width in widths]
    width_dxa[-1] += 9360 - sum(width_dxa)
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.first_child_found_in("w:tblW")
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:type"), "dxa")
    tbl_w.set(qn("w:w"), "9360")
    tbl_ind = tbl_pr.first_child_found_in("w:tblInd")
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:type"), "dxa")
    tbl_ind.set(qn("w:w"), "120")
    layout = OxmlElement("w:tblLayout")
    layout.set(qn("w:type"), "fixed")
    tbl_pr.append(layout)

    existing_grid = table._tbl.tblGrid
    if existing_grid is not None:
        table._tbl.remove(existing_grid)
    tbl_grid = OxmlElement("w:tblGrid")
    for dxa in width_dxa:
        grid_col = OxmlElement("w:gridCol")
        grid_col.set(qn("w:w"), str(dxa))
        tbl_grid.append(grid_col)
    table._tbl.insert(1, tbl_grid)

    for row in table.rows:
        for idx, dxa in enumerate(width_dxa):
            cell = row.cells[idx]
            cell.width = Inches(dxa / 1440)
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.first_child_found_in("w:tcW")
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:type"), "dxa")
            tc_w.set(qn("w:w"), str(dxa))
            set_cell_margin(cell)


def add_table(doc: Document, headers: list[str], rows: list[tuple[str, ...]], widths: list[float]) -> None:
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_width(table, widths)
    for idx, header in enumerate(headers):
        cell = table.rows[0].cells[idx]
        cell.text = header
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_shading(cell, COLORS["blue"].lstrip("#"))
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                run.font.bold = True
                run.font.color.rgb = RGBColor(255, 255, 255)
                run.font.size = Pt(9)
    for row_data in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row_data):
            cells[idx].text = value
            cells[idx].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
            for paragraph in cells[idx].paragraphs:
                paragraph.paragraph_format.space_after = Pt(2)
                for run in paragraph.runs:
                    run.font.size = Pt(9)
    set_table_width(table, widths)


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        paragraph = doc.add_paragraph(style="List Bullet")
        paragraph.paragraph_format.space_after = Pt(4)
        paragraph.paragraph_format.line_spacing = 1.25
        paragraph.add_run(item)


def configure_doc_styles(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.font.color.rgb = RGBColor(26, 32, 48)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    for name, size, color, before, after in [
        ("Heading 1", 16, COLORS["blue"], 18, 10),
        ("Heading 2", 13, COLORS["blue"], 14, 7),
        ("Heading 3", 12, COLORS["blue_dark"], 10, 5),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor(*hex_to_rgb(color))
        style.font.bold = True
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True


def build_docx(diagram_path: Path) -> Path:
    DOC_DIR.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_doc_styles(doc)

    header = doc.sections[0].header.paragraphs[0]
    header.text = "Xiaoxiao IELTS Technical Architecture Map"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        run.font.size = Pt(8)
        run.font.color.rgb = RGBColor(90, 98, 112)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = title.add_run("Xiaoxiao IELTS Technical Architecture Map")
    run.font.name = "Calibri"
    run.font.size = Pt(24)
    run.font.bold = True
    run.font.color.rgb = RGBColor(*hex_to_rgb(COLORS["navy"]))

    subtitle = doc.add_paragraph()
    subtitle.add_run("Complete repository architecture report. ").bold = True
    subtitle.add_run(f"Generated {GENERATED_DATE} from {SOURCE_MD}.")

    doc.add_heading("1. Executive Summary", level=1)
    doc.add_paragraph(
        "Xiaoxiao IELTS is a Vue 3 + Vite + TypeScript IELTS study app for Chinese-first learners. "
        "The codebase combines local training content with Supabase-backed authentication, private "
        "progress sync, AI scoring, full mock-exam orchestration, rewards, and streak repair."
    )
    add_table(doc, ["Area", "Value", "Meaning"], FACTS, [1.5, 1.0, 4.0])

    doc.add_heading("2. Complete System Architecture", level=1)
    doc.add_paragraph(
        "The system is split into browser runtime, Pinia state, service adapters, bundled content, "
        "Supabase Auth/Postgres/RPC/Edge Functions, and external AI providers. The main dependency "
        "direction is browser -> services -> Supabase/functions -> model providers."
    )
    doc.add_picture(str(diagram_path), width=Inches(6.5))
    caption = doc.add_paragraph("Figure 1. Full system map generated from the repository code map.")
    caption.style = doc.styles["Caption"]

    doc.add_heading("3. Entry Points and Route Surface", level=1)
    add_table(
        doc,
        ["Entry", "Location", "Purpose"],
        [
            ("NPM scripts", "apps/web-vue/package.json", "dev, typecheck, test, test:e2e, build, serve"),
            ("Vite config", "apps/web-vue/vite.config.ts", "Vue plugin, aliases, dev port 5175, Vitest config"),
            ("Vue bootstrap", "apps/web-vue/src/main.ts", "create app, install Pinia/router, init auth, cloud sync watcher"),
            ("Shell", "apps/web-vue/src/App.vue", "login layout vs authenticated app shell"),
            ("Router", "apps/web-vue/src/router/index.ts", "16 route records plus auth guard"),
            ("Writing function", "supabase/functions/score-writing/index.ts", "signed-in AI writing endpoint"),
            ("Speaking function", "supabase/functions/score-speaking/index.ts", "signed-in audio scoring endpoint"),
            ("Objective function", "supabase/functions/ielts-objective/index.ts", "signed-in L/R scoring endpoint"),
            ("Health function", "supabase/functions/ai-health/index.ts", "signed-in AI health endpoint"),
        ],
        [1.45, 2.6, 2.45],
    )
    doc.add_heading("Route map", level=2)
    add_table(doc, ["Path", "Page", "Auth", "Role"], ROUTES, [1.2, 2.0, 1.2, 2.1])

    doc.add_heading("4. Frontend Runtime Architecture", level=1)
    doc.add_paragraph(
        "The frontend follows a practical layered structure: route pages and components call Pinia stores; "
        "stores coordinate service calls; services isolate content, localStorage, Supabase tables/RPCs, "
        "Edge Functions, browser audio APIs, and UX utilities."
    )
    doc.add_heading("Pinia stores", level=2)
    add_table(doc, ["Store", "Main state", "Main effects"], STORES, [1.35, 2.45, 2.7])
    doc.add_heading("Service layer", level=2)
    add_table(doc, ["Service", "Responsibility"], SERVICES, [2.05, 4.45])

    doc.add_heading("5. Core Flows", level=1)
    doc.add_heading("Bootstrap and cloud sync", level=2)
    add_bullets(
        doc,
        [
            "main.ts calls auth.initialize(), then watches auth.user?.id.",
            "When signed in, dashboard, flashcard, and gamification stores connect to the cloud user.",
            "The stores then sync profile/progress/errors, flashcards, and learning stats through dataService.",
            "When anonymous or unconfigured, the app falls back to scoped localStorage and explicit errors on cloud-only paths.",
        ],
    )
    doc.add_heading("Writing AI scoring", level=2)
    add_bullets(
        doc,
        [
            "Writing store submits essay, prompt, task type, request ID, and optional previous draft.",
            "scoring.ts requires Supabase config and an active session, then calls score-writing.",
            "The Edge Function verifies the bearer token, claims an AI request, calls DeepSeek first, then Gemini fallback if needed.",
            "The shared scoring package detects limiting features, calibrates the score, and finish_ai_request records status and latency.",
        ],
    )
    doc.add_heading("Speaking AI scoring", level=2)
    add_bullets(
        doc,
        [
            "speakingScoring.ts converts recordings into WAV/base64 and invokes score-speaking.",
            "The Edge Function verifies auth, claims quota, sends native audio to Gemini, parses transcript/rubric, and calibrates.",
            "The speaking store saves attempts and study-session events through dataService.",
        ],
    )
    doc.add_heading("Objective and full mock flows", level=2)
    add_bullets(
        doc,
        [
            "Listening/reading objective scoring uses bundled local answer keys in dev and ielts-objective in production.",
            "The objective scorer normalizes answers for casing, punctuation, plural handling, and NFKC differences.",
            "mockExam coordinates L -> R -> W -> S, configures each skill store, snapshots module state, and persists interrupted mocks.",
        ],
    )

    doc.add_heading("6. Supabase Backend", level=1)
    doc.add_paragraph(
        "Supabase is not just optional future work in the current code. It is the live backend surface for auth, "
        "private profile sync, study sessions, attempts, flashcards, mock results, AI request logs, rewards, "
        "streak repair, and AI Edge Functions."
    )
    doc.add_heading("Tables", level=2)
    add_table(doc, ["Table", "Purpose", "Access model"], TABLES, [2.0, 3.0, 1.5])
    doc.add_heading("RPCs", level=2)
    add_table(doc, ["RPC", "Purpose"], RPCS, [2.25, 4.25])
    doc.add_heading("Edge Functions", level=2)
    add_table(doc, ["Function", "Role"], EDGE_FUNCTIONS, [2.0, 4.5])

    doc.add_heading("7. Content, Configuration, Deployment, and Tests", level=1)
    add_table(
        doc,
        ["Area", "Architecture detail"],
        [
            ("App content", "apps/web-vue/src/content contains generated original IELTS-style listening, reading, writing, speaking, vocabulary, and local answer-key modules."),
            ("Root content", "content/ contains JSON samples, source-index data, and default flashcard/lesson fixtures."),
            ("Audio", "apps/web-vue/public/audio/listening contains 48 MP3 assets consumed by listening sessions."),
            ("Frontend env", "VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_ROUTER_MODE."),
            ("Edge secrets", "SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, Gemini/DeepSeek model keys and quota env."),
            ("Deployment", "EdgeOne/Vercel build static dist from apps/web-vue; EdgeOne should use hash routing."),
            ("Validation", "npm run typecheck, npm run test, npm run build, npm run test:e2e where UI route behavior changes."),
        ],
        [1.7, 4.8],
    )

    doc.add_heading("8. Design Decisions and Gotchas", level=1)
    add_bullets(doc, GOTCHAS)

    doc.add_heading("9. Source and Verification Trail", level=1)
    doc.add_paragraph(
        "This deliverable is derived from the repository code-map document produced by direct reads of app entry points, "
        "router, stores, services, shared scoring package, Supabase functions, SQL migrations, deployment config, scripts, "
        "docs, tests, and content modules."
    )
    doc.add_paragraph("Recommended verification commands after architecture-affecting code changes:")
    commands = doc.add_paragraph()
    commands.style = doc.styles["No Spacing"]
    run = commands.add_run("cd apps\\web-vue\nnpm run typecheck\nnpm run test\nnpm run build\nnpm run test:e2e")
    run.font.name = "Consolas"
    run.font.size = Pt(9)

    out = DOC_DIR / "xiaoxiao-ielts-architecture-report.docx"
    doc.save(out)
    return out


def slide_html(title: str, subtitle: str, body: str, theme: str, label: str, idx: int, total: int) -> str:
    return textwrap.dedent(f"""\
      <section class="slide {theme}">
        <div class="slide-chrome"><span>{escape(label)}</span><span>{idx:02d} / {total:02d}</span></div>
        <main class="slide-body">
          <div class="kicker"></div>
          <h2>{title}</h2>
          <p class="lead">{subtitle}</p>
          {body}
        </main>
        <div class="slide-foot"><span>{escape(HTML_FOOTER)}</span><span>{GENERATED_DATE}</span></div>
      </section>
    """)


def stat_grid() -> str:
    cells = "".join(
        f'<div class="stat"><strong>{escape(value)}</strong><span>{escape(label)}</span><small>{escape(note)}</small></div>'
        for label, value, note in FACTS
    )
    return f'<div class="stats-grid">{cells}</div>'


def html_list(items: list[str]) -> str:
    return "<ul>" + "".join(f"<li>{escape(item)}</li>" for item in items) + "</ul>"


def column_blocks(columns: list[tuple[str, list[str]]]) -> str:
    blocks = []
    for title, items in columns:
        blocks.append(f'<div class="panel"><h3>{escape(title)}</h3>{html_list(items)}</div>')
    return f'<div class="columns columns-{len(columns)}">{"".join(blocks)}</div>'


def system_map_html() -> str:
    nodes = [
        ("Learner", "Browser user"),
        ("Vue runtime", "main, App, router, pages, components"),
        ("Pinia stores", "auth, dashboard, flashcards, skills, mockExam"),
        ("Services", "data, scoring, objective, content, audio, UX"),
        ("Local content", "question pools, answer keys, MP3, vocabulary"),
        ("Supabase", "Auth, tables, RLS, RPC, Edge Functions"),
        ("AI providers", "DeepSeek writing; Gemini speaking/fallback/health"),
    ]
    out = '<div class="map-row">'
    for idx, (title, detail) in enumerate(nodes):
        out += f'<div class="map-node"><b>{escape(title)}</b><span>{escape(detail)}</span></div>'
        if idx < len(nodes) - 1:
            out += '<div class="map-arrow">&rarr;</div>'
    out += "</div>"
    return out


def flow_html(steps: list[tuple[str, str]]) -> str:
    out = '<div class="flow">'
    for idx, (title, detail) in enumerate(steps, 1):
        out += f'<div class="flow-step"><span>{idx:02d}</span><b>{escape(title)}</b><p>{escape(detail)}</p></div>'
    out += "</div>"
    return out


def build_html() -> Path:
    HTML_DIR.mkdir(parents=True, exist_ok=True)
    slides = [
        ("小小雅思架构图", "Complete architecture map for the Vue/Supabase IELTS training app.", stat_grid(), "dark cover", "ARCHITECTURE", 1),
        ("What this repo really is", "A local-first IELTS product with cloud sync and AI scoring, not just a frontend scaffold.", column_blocks([
            ("Product surface", ["Daily dashboard", "Diagnostic and plan", "L/R/W/S practice", "Full mock exam", "Review, flashcards, coach, profile"]),
            ("Engineering surface", ["Vue 3 + Vite", "Pinia stores", "Supabase Auth/Postgres/RPC/Edge", "Shared scoring package", "Vitest + Playwright"]),
        ]), "light", "SUMMARY", 2),
        ("Complete system topology", "The main runtime dependency chain is browser -> stores -> services -> Supabase/functions -> providers.", system_map_html(), "dark", "SYSTEM", 3),
        ("Frontend runtime", "Bootstrapping and route guards keep authentication and sync behavior centralized.", column_blocks([
            ("Entry", ["main.ts creates app", "Pinia and router install", "auth.initialize()", "watch auth.user?.id"]),
            ("Shell", ["App.vue switches layouts", "SidebarNav + BottomNav", "sync warning banner", "RouterView owns pages"]),
            ("Routes", ["16 protected routes", "/login is publicOnly", "hash routing by default", "web history only when configured"]),
        ]), "light", "FRONTEND", 4),
        ("Pinia state map", "Stores keep domain workflows explicit and route pages relatively thin.", column_blocks([
            ("Identity + plan", ["supabase-auth", "dashboard", "flashcard", "gamification"]),
            ("IELTS skills", ["listening", "reading", "writing", "speaking"]),
            ("Exam coordinator", ["mockExam starts modules", "snapshots active store", "restores interrupted mocks", "submits draft result"]),
        ]), "dark", "STATE", 5),
        ("Service boundary", "The service layer isolates browser APIs, bundled content, Supabase calls, and AI functions.", column_blocks([
            ("Data", ["dataService", "Supabase client", "config validation", "table/RPC adapters"]),
            ("Scoring", ["scoring.ts", "speakingScoring.ts", "objectiveAnswerKeys", "diagnosticScoring"]),
            ("UX/content", ["contentLibrary", "privateStudyPlan", "audio/media", "i18n/theme/rewards"]),
        ]), "light", "SERVICES", 6),
        ("Writing and speaking AI flow", "AI requests are signed-in, quota-claimed, provider-routed, calibrated, and logged.", flow_html([
            ("Client submit", "Writing sends essay/prompt; speaking sends WAV/base64 audio."),
            ("Edge auth", "Functions verify bearer token through Supabase Auth."),
            ("Quota claim", "claim_ai_request enforces daily limits, cooldown, and duplicates."),
            ("Provider call", "DeepSeek primary for writing, Gemini fallback; Gemini audio for speaking."),
            ("Calibration", "shared @ielts/scoring detects limiting features and half-band score."),
            ("Finish log", "finish_ai_request records success/error and latency."),
        ]), "dark", "AI", 7),
        ("Objective and mock exam flow", "Objective L/R scoring is answer-key based; full mock state is cross-store.", flow_html([
            ("Mode branch", "Dev uses local answer keys; production invokes ielts-objective."),
            ("Normalize", "NFKC, punctuation, casing, and plural differences are handled."),
            ("Mock start", "mockExam configures L, R, W, S stores in sequence."),
            ("Snapshot", "Active module snapshots persist to localStorage."),
            ("Submit", "Final draft result writes mock scores and weaknesses."),
        ]), "light", "EXAM", 8),
        ("Supabase backend", "The backend owns identity, private data, quota enforcement, and provider calls.", column_blocks([
            ("Tables", [row[0] for row in TABLES[:6]]),
            ("More tables", [row[0] for row in TABLES[6:]]),
            ("RPCs/functions", ["record_study_session", "get_learning_stats", "claim/finish_ai_request", "score-writing", "score-speaking", "ielts-objective"]),
        ]), "dark", "BACKEND", 9),
        ("Content and deployment", "The app ships original/generated practice content and keeps deployment secrets split correctly.", column_blocks([
            ("Content", ["src/content modules", "root content JSON", "48 MP3 assets", "source index only for unlicensed material"]),
            ("Config", ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY", "VITE_ROUTER_MODE", "provider secrets only in Supabase"]),
            ("Deploy/test", ["EdgeOne/Vercel static dist", "hash routing for EdgeOne", "typecheck/test/build/e2e"]),
        ]), "light", "OPS", 10),
        ("Design decisions and gotchas", "The architecture has several non-obvious constraints future changes should preserve.", column_blocks([
            ("Auth/data", GOTCHAS[:4]),
            ("Scoring/exam", GOTCHAS[4:7]),
            ("Content/deploy", GOTCHAS[7:]),
        ]), "dark", "RISKS", 11),
        ("Deliverables", "This deck is paired with a DOCX report and editable PPTX generated from the same architecture spine.", column_blocks([
            ("Report", ["DOCX technical reference", "table-heavy architecture inventory", "embedded full-system diagram"]),
            ("Presentation", ["PPTX editable deck", "official artifact-tool build", "PNG previews and contact sheet"]),
            ("HTML slides", ["Signal template style", "keyboard navigation", "open index.html directly"]),
        ]), "light end", "OUTPUT", 12),
    ]
    slide_markup = "".join(slide_html(t, s, b, theme, label, idx, 12) for t, s, b, theme, label, idx in slides)
    html = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Xiaoxiao IELTS Architecture Slides</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,600&family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    :root {{
      --c-bg: #1c2644; --c-bg-alt: #232f55; --c-bg-light: #f0ece3; --c-bg-light-alt: #e6e0d4;
      --c-fg: #e2dcd0; --c-fg-2: #8a96a8; --c-fg-light: #1a2030; --c-fg-light-2: #5a6270;
      --c-accent: #c8a870; --c-border: #2e3d5c; --c-border-light: #cac4b4;
      --f-display: "Source Serif 4", "Noto Sans SC", Georgia, serif;
      --f-body: "DM Sans", "Noto Sans SC", system-ui, sans-serif;
      --f-mono: "IBM Plex Mono", Consolas, monospace;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{ margin: 0; height: 100%; overflow: hidden; background: var(--c-bg); color: var(--c-fg); }}
    body {{ font-family: var(--f-body); -webkit-font-smoothing: antialiased; }}
    #deck {{ display: flex; height: 100vh; transition: transform 720ms cubic-bezier(.77,0,.175,1); }}
    .slide {{ flex: 0 0 100vw; width: 100vw; height: 100vh; padding: 5.5vh 7.5vw; display: grid; grid-template-rows: auto 1fr auto; position: relative; overflow: hidden; }}
    .slide.dark {{ background: var(--c-bg); color: var(--c-fg); }}
    .slide.dark::before {{ content: ""; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px); background-size: 80px 80px; pointer-events: none; }}
    .slide.light {{ background: var(--c-bg-light); color: var(--c-fg-light); }}
    .slide.cover h2 {{ font-size: 8.4vw; line-height: .96; max-width: 78vw; margin-top: 5vh; }}
    .slide.end h2 {{ font-size: 5.6vw; }}
    .slide-chrome, .slide-foot {{ display: flex; justify-content: space-between; align-items: center; font-family: var(--f-mono); font-size: .78vw; letter-spacing: .14em; text-transform: uppercase; color: var(--c-fg-2); border-bottom: 1px solid var(--c-border); padding-bottom: 1.1vh; position: relative; z-index: 1; }}
    .light .slide-chrome, .light .slide-foot {{ color: var(--c-fg-light-2); border-color: var(--c-border-light); }}
    .slide-foot {{ border-bottom: 0; border-top: 1px solid var(--c-border); padding-top: 1.1vh; padding-bottom: 0; }}
    .light .slide-foot {{ border-color: var(--c-border-light); }}
    .slide-body {{ min-height: 0; align-self: center; position: relative; z-index: 1; }}
    .kicker {{ width: 36px; height: 1px; background: var(--c-accent); margin-bottom: 2.2vh; }}
    h2 {{ font-family: var(--f-display); font-size: 3.45vw; line-height: 1.08; margin: 0 0 1.8vh; letter-spacing: 0; font-weight: 600; }}
    .lead {{ font-size: 1.23vw; line-height: 1.55; max-width: 70vw; color: var(--c-fg-2); margin: 0 0 3.5vh; }}
    .light .lead {{ color: var(--c-fg-light-2); }}
    .stats-grid {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.2vh 2vw; margin-top: 4vh; }}
    .stat {{ border-top: 1px solid var(--c-border); padding-top: 2vh; min-height: 16vh; }}
    .light .stat {{ border-color: var(--c-border-light); }}
    .stat strong {{ display: block; font-family: var(--f-display); font-size: 5.3vw; line-height: .9; color: var(--c-accent); font-weight: 600; }}
    .stat span {{ display: block; margin-top: 1vh; font-size: 1.04vw; }}
    .stat small {{ display: block; margin-top: .7vh; color: var(--c-fg-2); line-height: 1.45; }}
    .light .stat small {{ color: var(--c-fg-light-2); }}
    .columns {{ display: grid; gap: 2.1vw; align-items: stretch; }}
    .columns-2 {{ grid-template-columns: repeat(2, 1fr); }}
    .columns-3 {{ grid-template-columns: repeat(3, 1fr); }}
    .panel {{ border-top: 2px solid var(--c-accent); padding-top: 2vh; min-height: 33vh; }}
    .panel h3 {{ font-family: var(--f-display); font-size: 1.75vw; margin: 0 0 1.2vh; font-weight: 600; }}
    ul {{ list-style: none; padding: 0; margin: 0; }}
    li {{ position: relative; padding-left: 1.55em; margin: 0 0 1.05vh; font-size: 1.02vw; line-height: 1.55; color: inherit; }}
    li::before {{ content: "—"; position: absolute; left: 0; top: 0; color: var(--c-accent); font-family: var(--f-mono); }}
    .map-row {{ display: grid; grid-template-columns: 1fr .18fr 1.2fr .18fr 1.1fr .18fr 1.2fr .18fr 1fr .18fr 1.25fr .18fr 1fr; align-items: center; gap: .75vw; }}
    .map-node {{ min-height: 22vh; border: 1px solid var(--c-border); padding: 2vh 1.15vw; display: flex; flex-direction: column; justify-content: center; }}
    .map-node b {{ font-family: var(--f-display); color: var(--c-accent); font-size: 1.55vw; line-height: 1.15; margin-bottom: 1vh; }}
    .map-node span {{ color: var(--c-fg-2); line-height: 1.42; font-size: .93vw; }}
    .map-arrow {{ color: var(--c-accent); font-family: var(--f-mono); text-align: center; font-size: 1.4vw; }}
    .flow {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.1vh 2vw; }}
    .flow-step {{ border-top: 2px solid var(--c-accent); padding: 1.6vh 1.2vw 0 0; min-height: 15vh; }}
    .flow-step span {{ font-family: var(--f-display); font-size: 2.5vw; color: var(--c-accent); line-height: 1; }}
    .flow-step b {{ display: block; font-family: var(--f-display); font-size: 1.45vw; margin: .7vh 0; }}
    .flow-step p {{ margin: 0; color: var(--c-fg-2); font-size: .94vw; line-height: 1.48; }}
    .light .flow-step p {{ color: var(--c-fg-light-2); }}
    #nav {{ position: fixed; right: 2.2vw; bottom: 2.2vh; display: flex; align-items: center; gap: .55vw; z-index: 5; }}
    #nav button {{ width: 8px; height: 8px; border-radius: 999px; border: 1px solid var(--c-accent); background: transparent; padding: 0; cursor: pointer; }}
    #nav button.active {{ background: var(--c-accent); }}
    #counter {{ font-family: var(--f-mono); color: var(--c-accent); font-size: .8vw; margin-left: .6vw; }}
  </style>
</head>
<body>
  <div id="deck">{slide_markup}</div>
  <div id="nav"><div id="dots"></div><span id="counter"></span></div>
  <script>
    (() => {{
      const deck = document.getElementById("deck");
      const slides = Array.from(document.querySelectorAll(".slide"));
      const dots = document.getElementById("dots");
      const counter = document.getElementById("counter");
      let current = 0;
      slides.forEach((_, i) => {{
        const button = document.createElement("button");
        button.addEventListener("click", () => go(i));
        dots.appendChild(button);
      }});
      function go(i) {{
        current = Math.max(0, Math.min(slides.length - 1, i));
        deck.style.transform = `translateX(-${{current}}00vw)`;
        [...dots.children].forEach((button, idx) => button.classList.toggle("active", idx === current));
        counter.textContent = `${{current + 1}} / ${{slides.length}}`;
      }}
      document.addEventListener("keydown", (event) => {{
        if (["ArrowRight", "ArrowDown", " "].includes(event.key)) {{ event.preventDefault(); go(current + 1); }}
        if (["ArrowLeft", "ArrowUp"].includes(event.key)) {{ event.preventDefault(); go(current - 1); }}
        if (event.key === "Home") go(0);
        if (event.key === "End") go(slides.length - 1);
      }});
      go(0);
    }})();
  </script>
</body>
</html>
"""
    out = HTML_DIR / "index.html"
    out.write_text(html, encoding="utf-8")
    return out


PPT_DECK = [
    {
        "kind": "cover",
        "theme": "dark",
        "section": "ARCHITECTURE",
        "title": "Xiaoxiao IELTS Architecture Map",
        "subtitle": "Vue 3 + Pinia + original IELTS content + Supabase Auth/Postgres/RPC/Edge Functions + DeepSeek/Gemini scoring.",
        "stats": FACTS[:4],
    },
    {
        "kind": "stats",
        "theme": "light",
        "section": "REPO FACTS",
        "title": "The repo is a full product surface, not a frontend-only scaffold.",
        "subtitle": "The current code includes authenticated cloud data, AI Edge Functions, RLS migrations, and production deployment notes.",
        "stats": FACTS,
    },
    {
        "kind": "system",
        "theme": "dark",
        "section": "SYSTEM",
        "title": "Complete runtime topology",
        "subtitle": "Browser runtime moves through stores and services before crossing into Supabase and model providers.",
        "nodes": [
            ("Learner", "Browser"),
            ("Vue app", "main, App, router, pages"),
            ("Pinia", "auth, dashboard, skills, mockExam"),
            ("Services", "data, scoring, content, audio"),
            ("Supabase", "Auth, tables, RPC, Edge"),
            ("Providers", "DeepSeek, Gemini"),
        ],
    },
    {
        "kind": "columns",
        "theme": "light",
        "section": "FRONTEND",
        "title": "Frontend module architecture",
        "subtitle": "Route pages stay close to domain workflows; stores coordinate service boundaries and persistence.",
        "columns": [
            ("Entry/shell", ["main.ts", "App.vue", "router/index.ts", "SidebarNav + BottomNav"]),
            ("Pages", ["dashboard", "diagnostic", "plan/library", "L/R/W/S", "mock-tests/review"]),
            ("Components", ["audio player", "exam answer sheet", "rubric panels", "recorder", "gamification widgets"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "STATE",
        "title": "Pinia stores are the product's state backbone.",
        "subtitle": "The high-level contract is route/page -> component -> store -> service.",
        "columns": [
            ("Identity + progress", ["supabase-auth", "dashboard", "flashcard", "gamification"]),
            ("Skill modules", ["listening", "reading", "writing", "speaking"]),
            ("Exam orchestration", ["mockExam", "L -> R -> W -> S", "snapshot/restore", "draft result submit"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "light",
        "section": "SERVICES",
        "title": "Services isolate volatility and external boundaries.",
        "subtitle": "Data, scoring, content, audio, i18n, rewards, and local diagnostics have explicit seams.",
        "columns": [
            ("Data", ["dataService", "Supabase client", "profile/progress", "attempt/session stats"]),
            ("Scoring", ["scoring.ts", "speakingScoring.ts", "objectiveAnswerKeys", "diagnosticScoring"]),
            ("Runtime utilities", ["contentLibrary", "privateStudyPlan", "media/audio", "i18n/theme/rewards"]),
        ],
    },
    {
        "kind": "flow",
        "theme": "dark",
        "section": "AI SCORING",
        "title": "AI scoring is signed, quota-claimed, provider-routed, calibrated, and logged.",
        "subtitle": "Writing uses DeepSeek primary plus Gemini fallback; speaking uses Gemini audio.",
        "steps": [
            ("Client submit", "essay or WAV/base64"),
            ("Auth verify", "Supabase bearer token"),
            ("Quota claim", "claim_ai_request RPC"),
            ("Provider call", "DeepSeek / Gemini"),
            ("Calibration", "@ielts/scoring caps"),
            ("Finish log", "finish_ai_request RPC"),
        ],
    },
    {
        "kind": "flow",
        "theme": "light",
        "section": "EXAM FLOW",
        "title": "Objective scoring and full mock flows are separate but coordinated.",
        "subtitle": "Objective L/R scoring can run locally in dev; mockExam coordinates all four skills.",
        "steps": [
            ("Objective branch", "local dev or Edge Function"),
            ("Normalize", "NFKC, punctuation, case"),
            ("Mock start", "configure L/R/W/S stores"),
            ("Progression", "L -> R -> W -> S"),
            ("Snapshot", "persist active module"),
            ("Submit", "mock bands + weaknesses"),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "BACKEND",
        "title": "Supabase owns identity, private data, and server-side enforcement.",
        "subtitle": "RLS protects direct tables while RPCs and Edge Functions own sensitive writes.",
        "columns": [
            ("Tables", [item[0] for item in TABLES[:5]]),
            ("More tables", [item[0] for item in TABLES[5:]]),
            ("RPC/functions", ["record_study_session", "get_learning_stats", "claim/finish_ai_request", "score-writing / speaking", "ielts-objective / health"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "light",
        "section": "OPS",
        "title": "Content, deployment, and tests complete the operating picture.",
        "subtitle": "The app ships original/generated content and keeps frontend env separate from provider secrets.",
        "columns": [
            ("Content", ["src/content modules", "source registry", "48 MP3 assets", "800 vocab chunks"]),
            ("Deployment", ["EdgeOne/Vercel", "hash routing default", "Supabase Edge secrets", "static dist output"]),
            ("Validation", ["vue-tsc", "Vitest", "Playwright", "Vite build", "AI eval harness"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "DECISIONS",
        "title": "The architecture has non-obvious constraints to preserve.",
        "subtitle": "These are the decisions most likely to matter during future edits.",
        "columns": [
            ("Auth/data", GOTCHAS[:4]),
            ("Scoring/exam", GOTCHAS[4:7]),
            ("Content/deploy", GOTCHAS[7:]),
        ],
    },
]


def js_literal(value) -> str:
    return json.dumps(value, ensure_ascii=True, indent=2)


def build_ppt_modules() -> None:
    SLIDES_DIR.mkdir(parents=True, exist_ok=True)
    (PLAN_DIR).mkdir(parents=True, exist_ok=True)
    (QA_DIR).mkdir(parents=True, exist_ok=True)
    helpers = f"""export const C = {{
  navy: "{COLORS['navy']}",
  navyAlt: "{COLORS['navy_alt']}",
  cream: "{COLORS['cream']}",
  creamAlt: "{COLORS['cream_alt']}",
  warm: "{COLORS['warm']}",
  mutedDark: "{COLORS['muted_dark']}",
  ink: "{COLORS['ink']}",
  muted: "{COLORS['muted']}",
  gold: "{COLORS['gold']}",
  border: "{COLORS['border']}",
  borderLight: "{COLORS['border_light']}",
}};

export const deck = {js_literal(PPT_DECK)};

function text(ctx, slide, value, left, top, width, height, options = {{}}) {{
  return ctx.addText(slide, {{
    text: value,
    left, top, width, height,
    fontSize: options.size || 22,
    color: options.color || C.ink,
    bold: Boolean(options.bold),
    typeface: options.face || {json.dumps(PPT_BODY_FACE)},
    align: options.align || "left",
    valign: options.valign || "top",
    insets: options.insets || {{ left: 0, right: 0, top: 0, bottom: 0 }},
  }});
}}

function rect(ctx, slide, left, top, width, height, fill, lineFill = "#00000000", lineWidth = 0) {{
  return ctx.addShape(slide, {{
    left, top, width, height,
    fill,
    line: {{ style: "solid", fill: lineFill, width: lineWidth }},
  }});
}}

function rule(ctx, slide, left, top, width, color) {{
  rect(ctx, slide, left, top, width, 1.5, color);
}}

function themeColors(theme) {{
  const dark = theme === "dark";
  return {{
    bg: dark ? C.navy : C.cream,
    bg2: dark ? C.navyAlt : C.creamAlt,
    fg: dark ? C.warm : C.ink,
    muted: dark ? C.mutedDark : C.muted,
    border: dark ? C.border : C.borderLight,
    dark,
  }};
}}

function background(ctx, slide, colors) {{
  rect(ctx, slide, 0, 0, ctx.W, ctx.H, colors.bg);
  if (colors.dark) {{
    for (let x = 0; x < ctx.W; x += 80) rect(ctx, slide, x, 0, 1, ctx.H, "#24304f");
    for (let y = 0; y < ctx.H; y += 80) rect(ctx, slide, 0, y, ctx.W, 1, "#24304f");
  }}
}}

function chrome(ctx, slide, slideData, index, total, colors) {{
  text(ctx, slide, slideData.section, 78, 38, 420, 20, {{ size: 11, color: colors.muted, face: {json.dumps(PPT_MONO_FACE)}, bold: true }});
  text(ctx, slide, String(index).padStart(2, "0"), 1150, 38, 60, 20, {{ size: 11, color: colors.muted, face: {json.dumps(PPT_MONO_FACE)}, align: "right" }});
  rule(ctx, slide, 78, 68, 1124, colors.border);
  rule(ctx, slide, 78, 655, 1124, colors.border);
  text(ctx, slide, {json.dumps(PPT_FOOTER)}, 78, 670, 420, 20, {{ size: 10, color: colors.muted, face: {json.dumps(PPT_MONO_FACE)} }});
  text(ctx, slide, `${{index}} / ${{total}}`, 1120, 670, 82, 20, {{ size: 10, color: colors.muted, face: {json.dumps(PPT_MONO_FACE)}, align: "right" }});
}}

function headline(ctx, slide, slideData, colors, top = 96) {{
  rule(ctx, slide, 78, top, 36, C.gold);
  text(ctx, slide, slideData.title, 78, top + 22, 880, 98, {{ size: 34, color: colors.fg, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
  text(ctx, slide, slideData.subtitle || "", 78, top + 122, 860, 52, {{ size: 17, color: colors.muted, face: {json.dumps(PPT_BODY_FACE)} }});
}}

function renderStats(ctx, slide, stats, colors, top = 255) {{
  const columns = 3;
  const gap = 28;
  const w = (1124 - gap * (columns - 1)) / columns;
  stats.forEach((item, i) => {{
    const col = i % columns;
    const row = Math.floor(i / columns);
    const left = 78 + col * (w + gap);
    const y = top + row * 160;
    rule(ctx, slide, left, y, w, colors.border);
    text(ctx, slide, item[1], left, y + 18, w, 55, {{ size: 46, color: C.gold, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    text(ctx, slide, item[0], left, y + 78, w, 28, {{ size: 17, color: colors.fg, bold: true }});
    text(ctx, slide, item[2], left, y + 108, w, 40, {{ size: 12, color: colors.muted }});
  }});
}}

function renderCoverStats(ctx, slide, stats, colors) {{
  const columns = 4;
  const gap = 26;
  const w = (1124 - gap * (columns - 1)) / columns;
  stats.forEach((item, i) => {{
    const left = 78 + i * (w + gap);
    const top = 488;
    rule(ctx, slide, left, top, w, colors.border);
    text(ctx, slide, item[1], left, top + 20, w, 48, {{ size: 39, color: C.gold, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    text(ctx, slide, item[0], left, top + 76, w, 24, {{ size: 14, color: colors.fg, bold: true }});
    text(ctx, slide, item[2], left, top + 104, w, 44, {{ size: 10.5, color: colors.muted }});
  }});
}}

function renderColumns(ctx, slide, columns, colors) {{
  const gap = 34;
  const w = (1124 - gap * (columns.length - 1)) / columns.length;
  columns.forEach((column, i) => {{
    const left = 78 + i * (w + gap);
    const top = 282;
    rule(ctx, slide, left, top, w, C.gold);
    text(ctx, slide, column[0], left, top + 24, w, 34, {{ size: 22, color: colors.fg, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    let y = top + 76;
    column[1].slice(0, 6).forEach((item) => {{
      text(ctx, slide, "-", left, y + 2, 20, 20, {{ size: 17, color: C.gold, face: {json.dumps(PPT_MONO_FACE)} }});
      text(ctx, slide, item, left + 28, y, w - 28, 34, {{ size: 14, color: colors.fg }});
      y += 41;
    }});
  }});
}}

function renderSystem(ctx, slide, nodes, colors) {{
  const gap = 18;
  const w = 154;
  const top = 305;
  nodes.forEach((node, i) => {{
    const left = 78 + i * (w + gap);
    rect(ctx, slide, left, top, w, 150, colors.dark ? C.navyAlt : "#ffffff", C.gold, 1.5);
    text(ctx, slide, node[0], left + 14, top + 22, w - 28, 32, {{ size: 19, color: C.gold, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    text(ctx, slide, node[1], left + 14, top + 67, w - 28, 54, {{ size: 12.5, color: colors.fg }});
    if (i < nodes.length - 1) {{
      text(ctx, slide, {json.dumps(PPT_ARROW_TEXT)}, left + w + 1, top + 62, gap, 30, {{ size: 16, color: C.gold, face: {json.dumps(PPT_MONO_FACE)}, align: "center" }});
    }}
  }});
}}

function renderFlow(ctx, slide, steps, colors) {{
  const columns = 3;
  const gap = 32;
  const w = (1124 - gap * 2) / 3;
  steps.forEach((step, i) => {{
    const col = i % columns;
    const row = Math.floor(i / columns);
    const left = 78 + col * (w + gap);
    const top = 270 + row * 165;
    rule(ctx, slide, left, top, w, C.gold);
    text(ctx, slide, String(i + 1).padStart(2, "0"), left, top + 22, 72, 44, {{ size: 34, color: C.gold, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    text(ctx, slide, step[0], left + 78, top + 26, w - 78, 28, {{ size: 18, color: colors.fg, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    text(ctx, slide, step[1], left + 78, top + 62, w - 78, 54, {{ size: 13, color: colors.muted }});
  }});
}}

export async function renderArchSlide(presentation, ctx, slideData, index, total) {{
  const slide = presentation.slides.add();
  const colors = themeColors(slideData.theme);
  background(ctx, slide, colors);
  chrome(ctx, slide, slideData, index, total, colors);
  if (slideData.kind === "cover") {{
    rule(ctx, slide, 78, 155, 48, C.gold);
    text(ctx, slide, slideData.title, 78, 190, 900, 154, {{ size: 50, color: colors.fg, face: {json.dumps(PPT_TITLE_FACE)}, bold: true }});
    text(ctx, slide, slideData.subtitle, 82, 360, 880, 65, {{ size: 19, color: colors.muted }});
    renderCoverStats(ctx, slide, slideData.stats, colors);
    return slide;
  }}
  headline(ctx, slide, slideData, colors);
  if (slideData.kind === "stats") renderStats(ctx, slide, slideData.stats, colors, 270);
  if (slideData.kind === "system") renderSystem(ctx, slide, slideData.nodes, colors);
  if (slideData.kind === "columns") renderColumns(ctx, slide, slideData.columns, colors);
  if (slideData.kind === "flow") renderFlow(ctx, slide, slideData.steps, colors);
  return slide;
}}
"""
    (SLIDES_DIR / "helpers.mjs").write_text(helpers, encoding="utf-8")
    for idx in range(1, len(PPT_DECK) + 1):
        module = f"""import {{ deck, renderArchSlide }} from "./helpers.mjs";

export async function slide{idx:02d}(presentation, ctx) {{
  return renderArchSlide(presentation, ctx, deck[{idx - 1}], {idx}, deck.length);
}}
"""
        (SLIDES_DIR / f"slide-{idx:02d}.mjs").write_text(module, encoding="utf-8")

    (PLAN_DIR / "profile-plan.md").write_text(
        textwrap.dedent(
            """\
            # Profile Plan

            Profile: engineering-platform.

            Reason: this is a developer/infrastructure deck whose proof objects are architecture maps, state/service boundaries, Supabase backend enforcement, and AI scoring flows.

            Template direction: frontend-slides Signal template. Use deep navy, warm paper, antique gold rules, serif headlines, sans body, mono chrome, and high-density but restrained layouts.
            """
        ),
        encoding="utf-8",
    )
    (PLAN_DIR / "claim-spine.md").write_text(
        textwrap.dedent(
            """\
            # Claim Spine

            1. Xiaoxiao IELTS is a full product surface, not only a Vue scaffold.
            2. The runtime architecture is browser -> Vue shell -> Pinia -> services -> Supabase/functions -> providers.
            3. AI scoring is protected by signed auth, server-side quota claiming, calibration, and request logs.
            4. mockExam coordinates the four skill stores and persists interrupted exam state.
            5. Supabase owns identity, RLS-protected private data, RPC-gated sensitive writes, and Edge Function provider calls.
            """
        ),
        encoding="utf-8",
    )
    (PLAN_DIR / "design-system.md").write_text(
        textwrap.dedent(
            f"""\
            # Design System

            Source template: Signal from beautiful-html-templates.

            Palette: navy {COLORS['navy']}, cream {COLORS['cream']}, antique gold {COLORS['gold']}, warm text {COLORS['warm']}, ink {COLORS['ink']}.

            Typography: serif headlines, sans body, mono chrome. PPTX uses editable Office-safe typefaces with the same hierarchy.

            Layout rules: chrome bar plus footer rule, sparse statement slides alternating with dense proof slides, no decorative rounded cards, no generic business slogans.
            """
        ),
        encoding="utf-8",
    )
    (QA_DIR / "comeback-scorecard.txt").write_text(
        textwrap.dedent(
            """\
            Final scorecard target
            - Profile fit: engineering-platform, pass
            - Proof objects: architecture map, AI flow, backend matrix, pass
            - Visual system: Signal-inspired navy/cream/gold, pass
            - Editability: native artifact-tool text and shapes, pass
            - Known limitation: PPTX is generated as a new editable deck using the Signal visual system rather than importing the HTML template as a native PPTX template.
            """
        ),
        encoding="utf-8",
    )


def main() -> None:
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    diagram = ASSET_DIR / "xiaoxiao-ielts-system-architecture.png"
    create_architecture_png(diagram)
    docx = build_docx(diagram)
    html = build_html()
    build_ppt_modules()
    manifest = {
        "generated_date": GENERATED_DATE,
        "source_markdown": str(SOURCE_MD),
        "diagram": str(diagram),
        "docx": str(docx),
        "html": str(html),
        "ppt_slides_dir": str(SLIDES_DIR),
        "ppt_workspace": str(PRES_DIR),
    }
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    (OUT_ROOT / "architecture-artifacts-manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
