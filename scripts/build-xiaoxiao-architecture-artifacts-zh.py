from __future__ import annotations

import importlib.util
import json
import textwrap
from datetime import date
from html import escape
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
BASE_SCRIPT = ROOT / "scripts" / "build-xiaoxiao-architecture-artifacts.py"
spec = importlib.util.spec_from_file_location("xiaoxiao_arch_base", BASE_SCRIPT)
base = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(base)

OUT_ROOT = ROOT / "outputs" / "manual-20260602-xiaoxiao-arch-zh"
DOC_DIR = OUT_ROOT / "documents"
HTML_DIR = OUT_ROOT / "frontend-slides" / "xiaoxiao-ielts-architecture-zh"
PRES_DIR = OUT_ROOT / "presentations" / "xiaoxiao-ielts-architecture-zh"
SLIDES_DIR = PRES_DIR / "slides"
ASSET_DIR = OUT_ROOT / "assets"
QA_DIR = PRES_DIR / "qa"
PLAN_DIR = PRES_DIR / "plan"
GENERATED_DATE = date(2026, 6, 2).isoformat()

FACTS_ZH = [
    ("已发现文件", "240", "通过 rg --files 统计的仓库表面"),
    ("TS/Vue 源码", "147", "前端源码与测试是主要工程面"),
    ("测试文件", "45", "Vitest、Vue Test Utils、Playwright"),
    ("SQL 迁移", "21", "Supabase schema、RLS、RPC、审计修复"),
    ("听力音频", "48", "public/audio/listening 下的 MP3"),
    ("代码/文档行数", "~28.6k", "源码、文档、配置、SQL、函数"),
]

ROUTES_ZH = [
    ("/login", "pages/login.vue", "publicOnly", "邮箱登录/注册"),
    ("/", "pages/index.vue", "requiresAuth", "每日学习仪表盘"),
    ("/diagnostic", "pages/diagnostic.vue", "requiresAuth", "基础水平诊断"),
    ("/plan", "pages/plan.vue", "requiresAuth", "学习计划"),
    ("/library", "pages/library.vue", "requiresAuth", "内容库"),
    ("/listening", "pages/listening.vue", "requiresAuth", "听力模块"),
    ("/reading", "pages/reading.vue", "requiresAuth", "阅读模块"),
    ("/writing", "pages/writing.vue", "requiresAuth", "写作模块"),
    ("/speaking", "pages/speaking.vue", "requiresAuth", "口语模块"),
    ("/mock-tests", "pages/mock-tests.vue", "requiresAuth", "完整 IELTS 模考"),
    ("/review", "pages/review.vue", "requiresAuth", "错题复盘"),
    ("/flashcards", "pages/flashcards.vue", "requiresAuth", "间隔复习卡片"),
    ("/coach", "pages/coach.vue", "requiresAuth", "教练视图"),
    ("/settings", "pages/settings.vue", "requiresAuth", "设置、语言、AI 健康检查"),
    ("/profile", "pages/profile.vue", "requiresAuth", "学习者画像"),
    ("/streak-repair", "pages/streak-repair.vue", "requiresAuth", "连续学习修复"),
]

STORES_ZH = [
    ("supabase-auth", "session、user、初始化状态", "getSession、监听 auth、登录/注册/退出"),
    ("dashboard", "私有画像、任务、错题、同步错误", "画像/进度/错题云同步"),
    ("flashcard", "卡片、到期队列、复习进度", "SRS 更新、卡片读写"),
    ("gamification", "XP、连续学习、徽章、奖励、修复", "学习统计、奖励/修复 RPC"),
    ("listening", "section、播放状态、答案", "听力练习/模考状态"),
    ("reading", "passage、计时、答案", "阅读练习/模考状态"),
    ("writing", "题目、草稿、计时、rubric", "AI 评分、attempt/session/error 写入"),
    ("speaking", "cue、录音、转写、rubric", "音频评分、attempt/session 写入"),
    ("mockExam", "模块顺序、快照、成绩录入", "四科模考编排"),
]

SERVICES_ZH = [
    ("dataService", "统一的 Supabase 表/RPC 适配层"),
    ("scoring.ts", "写作 Edge Function 客户端与响应校验"),
    ("speakingScoring.ts", "WAV/base64 转换与口语 Edge Function 客户端"),
    ("objectiveAnswerKeys", "开发环境本地答案键，生产环境远程客观题评分"),
    ("contentLibrary", "本地题库、每日内容包、来源索引"),
    ("privateStudyPlan", "学习画像规范化与每日任务生成"),
    ("diagnosticScoring", "本地保守基线诊断估分"),
    ("audio/media services", "录音、播放、语音合成、编码"),
    ("UX utilities", "i18n、theme、remember-me、debug、analytics"),
    ("motivation utilities", "间隔复习、奖励节点、连续学习修复题"),
]

TABLES_ZH = [
    ("private_profiles", "学习者画像和目标分数", "owner RLS"),
    ("daily_progress", "每日已完成任务 ID", "owner RLS"),
    ("error_logs", "按技能记录的复盘/错题", "owner RLS"),
    ("study_sessions", "学习时长与 XP 事件", "RPC-gated insert"),
    ("writing_attempts", "写作草稿与 rubric 结果", "owner RLS"),
    ("flashcards", "用户私有 SRS 卡片", "owner RLS"),
    ("speaking_attempts", "录音元数据、转写、rubric", "owner RLS"),
    ("ai_request_logs", "AI 配额、状态、延迟、provider/model", "service-role RPC writes"),
    ("mock_results", "模考成绩和弱点", "RPC-gated insert"),
    ("cash_reward_claims", "连续学习奖励领取", "RPC-gated insert"),
    ("streak_repairs", "一天内连续学习修复记录", "RPC-gated insert"),
]

RPCS_ZH = [
    ("record_study_session", "幂等写入已认证学习 session"),
    ("record_mock_result", "写入模考结果并联动学习 session"),
    ("get_learning_stats", "聚合 XP、连续学习、attempt、奖励、修复"),
    ("claim_ai_request", "AI 每日限制、冷却、重复请求保护"),
    ("finish_ai_request", "记录 AI 请求最终状态、延迟、错误"),
    ("record_reward_claim", "校验后写入现金奖励领取记录"),
    ("record_streak_repair", "只允许修复昨天的连续学习记录"),
    ("is_valid_ielts_scores", "SQL 层校验 IELTS 分数字段结构"),
]

EDGE_FUNCTIONS_ZH = [
    ("score-writing", "DeepSeek 写作主模型，Gemini 备用，写作校准器"),
    ("score-speaking", "Gemini 原生音频，转写/rubric，口语校准器"),
    ("ielts-objective", "服务端听力/阅读答案键评分"),
    ("ai-health", "已登录用户的 Gemini 健康检查与请求日志"),
]

GOTCHAS_ZH = [
    "应用默认受登录保护，只有 /login 是 publicOnly。",
    "Supabase 配置可以缺失，但 AI/云同步路径会在需要时明确报错。",
    "客观题评分在开发环境走本地答案键，生产环境走 ielts-objective Edge Function。",
    "写作评分有 provider 冗余：DeepSeek 主用、Gemini 备用；口语是 Gemini 音频。",
    "AI 调用限制由服务端 claim_ai_request 强制执行，不依赖前端计时器。",
    "mockExam 是四科模考协调器，并把中断模块快照写入 localStorage。",
    "study_sessions、mock_results、AI logs、奖励和修复记录逐步收敛到 RPC/grants 后面。",
    "外部 IELTS 资源只做来源索引；未授权内容不能复制进应用。",
    "EdgeOne 生产部署预期使用 hash routing。",
    "README 里关于后端阶段的描述已经滞后于当前 Supabase 实现。",
]

GOTCHAS_PPT_ZH = [
    "默认登录保护；只有 /login 公开。",
    "AI/云同步路径需要 Supabase 配置。",
    "客观题：dev 本地，prod 远程。",
    "写作 DeepSeek 主用、Gemini 备用；口语 Gemini。",
    "AI 限制由服务端 claim_ai_request 执行。",
    "mockExam 协调四科并保存快照。",
    "session、mock、AI log、奖励、修复走 RPC/grants。",
    "外部 IELTS 资源只做 metadata/source index。",
    "EdgeOne 生产使用 hash routing。",
    "README backend 状态已滞后。",
]


def set_run_font(run, name: str = "Microsoft YaHei") -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)


def apply_chinese_fonts(doc: Document) -> None:
    for style_name in ["Normal", "Heading 1", "Heading 2", "Heading 3", "Caption", "List Bullet"]:
        if style_name in doc.styles:
            style = doc.styles[style_name]
            style.font.name = "Microsoft YaHei"
            if style._element.rPr is not None and style._element.rPr.rFonts is not None:
                style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    for paragraph in doc.paragraphs:
        for run in paragraph.runs:
            set_run_font(run)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        set_run_font(run)


def configure_doc_styles_zh(doc: Document) -> None:
    base.configure_doc_styles(doc)
    normal = doc.styles["Normal"]
    normal.font.name = "Microsoft YaHei"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    for style_name in ["Heading 1", "Heading 2", "Heading 3"]:
        style = doc.styles[style_name]
        style.font.name = "Microsoft YaHei"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")


def create_architecture_png_zh(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (1800, 1080), base.hex_to_rgb(base.COLORS["cream"]))
    draw = ImageDraw.Draw(image)
    title_font = base.font(46, True)
    label_font = base.font(20, True)

    draw.rectangle((0, 0, 1800, 118), fill=base.hex_to_rgb(base.COLORS["navy"]))
    draw.text((70, 32), "小小雅思 - 完整系统架构图", fill=base.hex_to_rgb(base.COLORS["warm"]), font=title_font)
    draw.text((70, 86), "Vue + Pinia + 本地 IELTS 内容 + Supabase Auth/Postgres/RPC/Edge Functions + AI providers", fill=base.hex_to_rgb(base.COLORS["muted_dark"]), font=label_font)

    base.draw_box(draw, (70, 180, 300, 310), "学习者", ["浏览器用户", "登录后使用 App"], fill="#FFFFFF", outline=base.COLORS["border_light"], title_color=base.COLORS["ink"], body_color=base.COLORS["muted"])
    base.draw_box(draw, (390, 150, 860, 390), "前端：Vue 3 + Vite", ["main.ts 启动 App", "App.vue 选择布局", "16 个登录保护路由", "pages/components 承载学习流程"], fill="#FFFFFF", outline=base.COLORS["gold"], title_color=base.COLORS["ink"], body_color=base.COLORS["muted"])
    base.draw_box(draw, (390, 450, 860, 720), "客户端状态：Pinia", ["auth/dashboard/flashcard", "gamification", "listening/reading", "writing/speaking", "mockExam 编排模考"], fill="#FFFFFF", outline=base.COLORS["border_light"], title_color=base.COLORS["ink"], body_color=base.COLORS["muted"])
    base.draw_box(draw, (930, 150, 1260, 390), "服务层", ["dataService", "AI scoring clients", "objective answer keys", "content/daily plan", "audio/i18n/theme/rewards"], fill=base.COLORS["navy"], outline=base.COLORS["border"], title_color=base.COLORS["gold"], body_color=base.COLORS["warm"])
    base.draw_box(draw, (930, 450, 1260, 720), "本地内容与资产", ["写作/口语/阅读/听力", "本地答案键", "800 词汇 chunks", "48 个听力 MP3"], fill=base.COLORS["navy_alt"], outline=base.COLORS["border"], title_color=base.COLORS["gold"], body_color=base.COLORS["warm"])
    base.draw_box(draw, (1330, 150, 1715, 720), "Supabase 后端", ["Auth 邮箱会话", "11 张核心用户表", "RLS 保护私有数据", "RPC 写入敏感事件", "Edge Functions 调 AI"], fill="#FFFFFF", outline=base.COLORS["gold"], title_color=base.COLORS["ink"], body_color=base.COLORS["muted"])
    base.draw_box(draw, (1330, 790, 1715, 960), "外部模型", ["DeepSeek：写作主用", "Gemini：写作备用", "Gemini：口语/健康检查"], fill=base.COLORS["navy"], outline=base.COLORS["border"], title_color=base.COLORS["gold"], body_color=base.COLORS["warm"])
    base.draw_box(draw, (390, 790, 1260, 960), "工具与部署", ["Vitest、Vue Test Utils、happy-dom、Playwright、vue-tsc、Vite build", "EdgeOne/Vercel 静态部署；Supabase 保存服务端 secrets"], fill="#FFFFFF", outline=base.COLORS["border_light"], title_color=base.COLORS["ink"], body_color=base.COLORS["muted"], title_size=24)

    base.arrow(draw, (300, 245), (390, 245), base.COLORS["gold"])
    base.arrow(draw, (625, 390), (625, 450), base.COLORS["gold"])
    base.arrow(draw, (860, 260), (930, 260), base.COLORS["gold"])
    base.arrow(draw, (1095, 390), (1095, 450), base.COLORS["gold"])
    base.arrow(draw, (1260, 265), (1330, 265), base.COLORS["gold"])
    base.arrow(draw, (1520, 720), (1520, 790), base.COLORS["gold"])
    base.arrow(draw, (825, 720), (825, 790), base.COLORS["gold"])
    image.save(path)


def build_docx_zh(diagram_path: Path) -> Path:
    DOC_DIR.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_doc_styles_zh(doc)

    header = doc.sections[0].header.paragraphs[0]
    header.text = "小小雅思技术架构图"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        set_run_font(run)
        run.font.size = Pt(8)
        run.font.color.rgb = RGBColor(90, 98, 112)

    title = doc.add_paragraph()
    run = title.add_run("小小雅思技术架构图")
    set_run_font(run)
    run.font.size = Pt(24)
    run.font.bold = True
    run.font.color.rgb = RGBColor(*base.hex_to_rgb(base.COLORS["navy"]))

    subtitle = doc.add_paragraph()
    run = subtitle.add_run("完整仓库架构报告。")
    set_run_font(run)
    run.bold = True
    run = subtitle.add_run(f"生成日期：{GENERATED_DATE}。来源：{ROOT / 'docs' / 'code-map' / 'xiaoxiao-ielts-architecture.md'}。")
    set_run_font(run)

    doc.add_heading("1. 执行摘要", level=1)
    doc.add_paragraph(
        "小小雅思是一个面向中文学习者的 Vue 3 + Vite + TypeScript IELTS 学习应用。"
        "它不是单纯的前端 scaffold，而是包含本地练习内容、Supabase 登录与私有进度同步、"
        "AI 写作/口语评分、完整模考、奖励体系和连续学习修复的产品型仓库。"
    )
    base.add_table(doc, ["领域", "数值", "含义"], FACTS_ZH, [1.5, 1.0, 4.0])

    doc.add_heading("2. 完整系统架构", level=1)
    doc.add_paragraph(
        "系统被拆成浏览器运行时、Pinia 状态层、服务适配层、本地内容、Supabase Auth/Postgres/RPC/Edge Functions，"
        "以及外部 AI providers。核心依赖方向是：browser -> stores -> services -> Supabase/functions -> providers。"
    )
    doc.add_picture(str(diagram_path), width=Inches(6.5))
    caption = doc.add_paragraph("图 1. 根据仓库代码图生成的完整系统图。")
    caption.style = doc.styles["Caption"]

    doc.add_heading("3. 入口点与路由面", level=1)
    base.add_table(
        doc,
        ["入口", "位置", "作用"],
        [
            ("NPM scripts", "apps/web-vue/package.json", "dev、typecheck、test、test:e2e、build、serve"),
            ("Vite config", "apps/web-vue/vite.config.ts", "Vue 插件、alias、5175 dev port、Vitest 配置"),
            ("Vue bootstrap", "apps/web-vue/src/main.ts", "创建 app、安装 Pinia/router、初始化 auth、云同步 watcher"),
            ("Shell", "apps/web-vue/src/App.vue", "登录布局与认证后 app shell"),
            ("Router", "apps/web-vue/src/router/index.ts", "16 个路由记录与 auth guard"),
            ("Writing function", "supabase/functions/score-writing/index.ts", "已登录用户的 AI 写作评分端点"),
            ("Speaking function", "supabase/functions/score-speaking/index.ts", "已登录用户的音频评分端点"),
            ("Objective function", "supabase/functions/ielts-objective/index.ts", "已登录用户的听力/阅读客观题评分端点"),
            ("Health function", "supabase/functions/ai-health/index.ts", "已登录用户的 AI 健康检查端点"),
        ],
        [1.45, 2.6, 2.45],
    )
    doc.add_heading("路由表", level=2)
    base.add_table(doc, ["路径", "页面", "权限", "角色"], ROUTES_ZH, [1.2, 2.0, 1.2, 2.1])

    doc.add_heading("4. 前端运行时架构", level=1)
    doc.add_paragraph(
        "前端采用清晰的分层：route pages 和 components 调用 Pinia stores；stores 组织服务调用；"
        "services 隔离内容、localStorage、Supabase 表/RPC、Edge Functions、浏览器音频 API 和 UX 工具。"
    )
    doc.add_heading("Pinia stores", level=2)
    base.add_table(doc, ["Store", "主要状态", "主要副作用"], STORES_ZH, [1.35, 2.45, 2.7])
    doc.add_heading("服务层", level=2)
    base.add_table(doc, ["服务", "职责"], SERVICES_ZH, [2.05, 4.45])

    doc.add_heading("5. 核心流程", level=1)
    doc.add_heading("启动与云同步", level=2)
    base.add_bullets(doc, [
        "main.ts 调用 auth.initialize()，随后 watch auth.user?.id。",
        "登录后，dashboard、flashcard、gamification stores 连接 cloud user。",
        "stores 通过 dataService 同步 profile/progress/errors、flashcards 和 learning stats。",
        "匿名或未配置时，应用回退到 scoped localStorage；云端专属路径会明确报错。",
    ])
    doc.add_heading("写作 AI 评分", level=2)
    base.add_bullets(doc, [
        "Writing store 提交 essay、prompt、taskType、requestId 和可选 previousDraft。",
        "scoring.ts 要求 Supabase 配置和活跃 session，再调用 score-writing。",
        "Edge Function 校验 bearer token，claim AI request，先调用 DeepSeek，必要时回退 Gemini。",
        "共享 scoring package 检测限制特征、校准分数，并通过 finish_ai_request 记录状态和延迟。",
    ])
    doc.add_heading("口语 AI 评分", level=2)
    base.add_bullets(doc, [
        "speakingScoring.ts 把录音转为 WAV/base64 并调用 score-speaking。",
        "Edge Function 校验 auth、claim quota、把原生音频发送给 Gemini、解析 transcript/rubric 并校准。",
        "Speaking store 通过 dataService 保存 speaking_attempts 和 study_sessions。",
    ])
    doc.add_heading("客观题与完整模考", level=2)
    base.add_bullets(doc, [
        "听力/阅读客观题在 dev 走本地答案键，生产走 ielts-objective Edge Function。",
        "客观题评分会处理大小写、标点、复数和 NFKC 等差异。",
        "mockExam 按 L -> R -> W -> S 协调四个技能 store，并持久化中断模块快照。",
    ])

    doc.add_heading("6. Supabase 后端", level=1)
    doc.add_paragraph(
        "当前仓库中的 Supabase 已经是实际后端面：登录、私有画像同步、学习 session、attempts、flashcards、"
        "mock results、AI request logs、奖励、连续学习修复和 AI Edge Functions 都在这个面上。"
    )
    doc.add_heading("数据库表", level=2)
    base.add_table(doc, ["表", "用途", "访问模型"], TABLES_ZH, [2.0, 3.0, 1.5])
    doc.add_heading("RPC", level=2)
    base.add_table(doc, ["RPC", "用途"], RPCS_ZH, [2.25, 4.25])
    doc.add_heading("Edge Functions", level=2)
    base.add_table(doc, ["Function", "作用"], EDGE_FUNCTIONS_ZH, [2.0, 4.5])

    doc.add_heading("7. 内容、配置、部署与测试", level=1)
    base.add_table(
        doc,
        ["领域", "架构细节"],
        [
            ("应用内容", "apps/web-vue/src/content 包含原创/生成的听力、阅读、写作、口语、词汇和本地答案键模块。"),
            ("根目录内容", "content/ 包含 JSON samples、source-index 数据和默认 flashcard/lesson fixtures。"),
            ("音频", "apps/web-vue/public/audio/listening 包含 48 个 MP3 资产。"),
            ("前端环境变量", "VITE_SUPABASE_URL、VITE_SUPABASE_ANON_KEY、VITE_ROUTER_MODE。"),
            ("Edge secrets", "SUPABASE_URL、SUPABASE_ANON_KEY、SUPABASE_SERVICE_ROLE_KEY、Gemini/DeepSeek key、quota env。"),
            ("部署", "EdgeOne/Vercel 从 apps/web-vue 构建静态 dist；EdgeOne 应使用 hash routing。"),
            ("验证", "架构相关改动后运行 npm run typecheck、npm run test、npm run build；路由/UI 改动再跑 npm run test:e2e。"),
        ],
        [1.7, 4.8],
    )

    doc.add_heading("8. 关键设计决策与注意点", level=1)
    base.add_bullets(doc, GOTCHAS_ZH)

    doc.add_heading("9. 来源与验证线索", level=1)
    doc.add_paragraph(
        "本中文版交付物基于英文架构 code-map 本地化生成；英文 code-map 来自对 app 入口、router、stores、services、"
        "shared scoring package、Supabase functions、SQL migrations、部署配置、脚本、docs、tests 和内容模块的直接读取。"
    )

    apply_chinese_fonts(doc)
    out = DOC_DIR / "xiaoxiao-ielts-architecture-report.zh-CN.docx"
    doc.save(out)
    return out


def system_map_html_zh() -> str:
    nodes = [
        ("学习者", "浏览器使用者"),
        ("Vue runtime", "main、App、router、pages、components"),
        ("Pinia stores", "auth、dashboard、skills、mockExam"),
        ("Services", "data、scoring、objective、content、audio、UX"),
        ("本地内容", "题库、答案键、MP3、词汇"),
        ("Supabase", "Auth、tables、RLS、RPC、Edge"),
        ("AI providers", "DeepSeek 写作；Gemini 口语/备用/健康检查"),
    ]
    out = '<div class="map-row">'
    for idx, (title, detail) in enumerate(nodes):
        out += f'<div class="map-node"><b>{escape(title)}</b><span>{escape(detail)}</span></div>'
        if idx < len(nodes) - 1:
            out += '<div class="map-arrow">&rarr;</div>'
    return out + "</div>"


def build_html_zh() -> Path:
    HTML_DIR.mkdir(parents=True, exist_ok=True)
    base.FACTS = FACTS_ZH
    base.GOTCHAS = GOTCHAS_ZH
    base.HTML_FOOTER = "小小雅思架构图"
    slides = [
        ("小小雅思架构图", "Vue/Supabase IELTS 学习应用的完整技术架构图。", base.stat_grid(), "dark cover", "架构总览", 1),
        ("这个 repo 的真实形态", "它已经是带云同步和 AI 评分的产品型仓库，不只是前端 scaffold。", base.column_blocks([
            ("产品面", ["每日仪表盘", "诊断与计划", "听/读/写/说练习", "完整模考", "复盘、卡片、教练、画像"]),
            ("工程面", ["Vue 3 + Vite", "Pinia stores", "Supabase Auth/Postgres/RPC/Edge", "共享评分包", "Vitest + Playwright"]),
        ]), "light", "摘要", 2),
        ("完整系统拓扑", "主链路是 browser -> stores -> services -> Supabase/functions -> providers。", system_map_html_zh(), "dark", "系统", 3),
        ("前端运行时", "启动、路由守卫和云同步行为集中在入口层。", base.column_blocks([
            ("入口", ["main.ts 创建 app", "安装 Pinia 和 router", "auth.initialize()", "watch auth.user?.id"]),
            ("Shell", ["App.vue 选择布局", "SidebarNav + BottomNav", "同步 warning", "RouterView 承载页面"]),
            ("路由", ["16 个保护路由", "/login 是 publicOnly", "默认 hash routing", "配置后才用 web history"]),
        ]), "light", "前端", 4),
        ("Pinia 状态图", "Stores 让领域流程清晰，route pages 保持相对薄。", base.column_blocks([
            ("身份与计划", ["supabase-auth", "dashboard", "flashcard", "gamification"]),
            ("IELTS 技能", ["listening", "reading", "writing", "speaking"]),
            ("模考协调", ["mockExam 启动模块", "快照 active store", "恢复中断模考", "提交草稿结果"]),
        ]), "dark", "状态", 5),
        ("服务边界", "服务层隔离浏览器 API、本地内容、Supabase 调用和 AI functions。", base.column_blocks([
            ("Data", ["dataService", "Supabase client", "config validation", "table/RPC adapters"]),
            ("Scoring", ["scoring.ts", "speakingScoring.ts", "objectiveAnswerKeys", "diagnosticScoring"]),
            ("UX/content", ["contentLibrary", "privateStudyPlan", "audio/media", "i18n/theme/rewards"]),
        ]), "light", "服务", 6),
        ("写作与口语 AI 流程", "AI 请求必须登录、claim quota、路由 provider、校准并落日志。", base.flow_html([
            ("客户端提交", "写作提交 essay/prompt；口语提交 WAV/base64 audio。"),
            ("Edge auth", "Functions 通过 Supabase Auth 校验 bearer token。"),
            ("Quota claim", "claim_ai_request 控制每日限制、冷却、重复请求。"),
            ("Provider call", "写作 DeepSeek 主用/Gemini 备用；口语 Gemini audio。"),
            ("Calibration", "shared @ielts/scoring 检测限制特征并给半分档。"),
            ("Finish log", "finish_ai_request 记录成功/错误和延迟。"),
        ]), "dark", "AI", 7),
        ("客观题与完整模考", "客观题评分和完整模考是两条独立但协同的流程。", base.flow_html([
            ("模式分支", "Dev 用本地答案键；生产调用 ielts-objective。"),
            ("答案规范化", "处理 NFKC、标点、大小写和复数。"),
            ("模考启动", "mockExam 配置 L/R/W/S stores。"),
            ("顺序推进", "L -> R -> W -> S。"),
            ("快照", "持久化 active module。"),
            ("提交", "写入模考分数和弱点。"),
        ]), "light", "模考", 8),
        ("Supabase 后端", "后端负责身份、私有数据和服务端强制约束。", base.column_blocks([
            ("Tables", [row[0] for row in TABLES_ZH[:6]]),
            ("More tables", [row[0] for row in TABLES_ZH[6:]]),
            ("RPC/functions", ["record_study_session", "get_learning_stats", "claim/finish_ai_request", "score-writing", "score-speaking", "ielts-objective"]),
        ]), "dark", "后端", 9),
        ("内容、部署与测试", "应用内置原创/生成内容，并严格区分前端 env 与后端 secrets。", base.column_blocks([
            ("内容", ["src/content modules", "root content JSON", "48 个 MP3", "未授权材料只做 source index"]),
            ("配置", ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY", "VITE_ROUTER_MODE", "provider secrets 只在 Supabase"]),
            ("部署/验证", ["EdgeOne/Vercel static dist", "EdgeOne hash routing", "typecheck/test/build/e2e"]),
        ]), "light", "运维", 10),
        ("关键决策与注意点", "未来改代码时最容易踩坑的是这些架构约束。", base.column_blocks([
            ("Auth/data", GOTCHAS_ZH[:4]),
            ("Scoring/exam", GOTCHAS_ZH[4:7]),
            ("Content/deploy", GOTCHAS_ZH[7:]),
        ]), "dark", "风险", 11),
        ("交付物", "这套中文版 slides 配套中文 DOCX 和可编辑 PPTX，全部来自同一条架构主线。", base.column_blocks([
            ("报告", ["中文 DOCX 技术参考", "表格化架构清单", "嵌入完整系统图"]),
            ("演示", ["中文可编辑 PPTX", "official artifact-tool build", "PNG previews + contact sheet"]),
            ("HTML slides", ["Signal 模板风格", "键盘导航", "可直接打开 index.html"]),
        ]), "light end", "输出", 12),
    ]
    slide_markup = "".join(base.slide_html(t, s, b, theme, label, idx, 12) for t, s, b, theme, label, idx in slides)
    html = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>小小雅思架构图</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    :root {{ --c-bg:#1c2644; --c-bg-alt:#232f55; --c-bg-light:#f0ece3; --c-fg:#e2dcd0; --c-fg-2:#8a96a8; --c-fg-light:#1a2030; --c-fg-light-2:#5a6270; --c-accent:#c8a870; --c-border:#2e3d5c; --c-border-light:#cac4b4; --f-display:"Noto Sans SC","Microsoft YaHei",serif; --f-body:"DM Sans","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif; --f-mono:"IBM Plex Mono","Microsoft YaHei",monospace; }}
    * {{ box-sizing:border-box; }} html,body {{ margin:0;height:100%;overflow:hidden;background:var(--c-bg);color:var(--c-fg);font-family:var(--f-body); }}
    #deck {{ display:flex;height:100vh;transition:transform 720ms cubic-bezier(.77,0,.175,1); }}
    .slide {{ flex:0 0 100vw;width:100vw;height:100vh;padding:5.5vh 7.5vw;display:grid;grid-template-rows:auto 1fr auto;position:relative;overflow:hidden; }}
    .slide.dark {{ background:var(--c-bg);color:var(--c-fg); }} .slide.dark::before {{ content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:80px 80px; }}
    .slide.light {{ background:var(--c-bg-light);color:var(--c-fg-light); }}
    .slide-chrome,.slide-foot {{ display:flex;justify-content:space-between;font-family:var(--f-mono);font-size:.78vw;letter-spacing:.06em;color:var(--c-fg-2);border-bottom:1px solid var(--c-border);padding-bottom:1.1vh;position:relative;z-index:1; }}
    .light .slide-chrome,.light .slide-foot {{ color:var(--c-fg-light-2);border-color:var(--c-border-light); }} .slide-foot {{ border-bottom:0;border-top:1px solid var(--c-border);padding-top:1.1vh;padding-bottom:0; }}
    .slide-body {{ align-self:center;position:relative;z-index:1; }} .kicker {{ width:36px;height:1px;background:var(--c-accent);margin-bottom:2.2vh; }}
    h2 {{ font-family:var(--f-display);font-size:3.35vw;line-height:1.15;margin:0 0 1.8vh;font-weight:700;letter-spacing:0; }} .cover h2 {{ font-size:7vw;max-width:80vw; }}
    .lead {{ font-size:1.22vw;line-height:1.65;max-width:72vw;color:var(--c-fg-2);margin:0 0 3.5vh; }} .light .lead {{ color:var(--c-fg-light-2); }}
    .stats-grid {{ display:grid;grid-template-columns:repeat(3,1fr);gap:2.2vh 2vw;margin-top:4vh; }} .stat {{ border-top:1px solid var(--c-border);padding-top:2vh;min-height:16vh; }} .light .stat {{ border-color:var(--c-border-light); }}
    .stat strong {{ display:block;font-size:5.1vw;line-height:.9;color:var(--c-accent);font-weight:700; }} .stat span {{ display:block;margin-top:1vh;font-size:1.04vw;font-weight:600; }} .stat small {{ display:block;margin-top:.7vh;color:var(--c-fg-2);line-height:1.5; }} .light .stat small {{ color:var(--c-fg-light-2); }}
    .columns {{ display:grid;gap:2.1vw;align-items:start; }} .columns-2 {{ grid-template-columns:repeat(2,1fr); }} .columns-3 {{ grid-template-columns:repeat(3,1fr); }} .panel {{ border-top:2px solid var(--c-accent);padding-top:2vh;min-height:33vh; }} .panel h3 {{ font-size:1.65vw;margin:0 0 1.2vh;font-weight:700; }}
    ul {{ list-style:none;padding:0;margin:0; }} li {{ position:relative;padding-left:1.55em;margin:0 0 1.05vh;font-size:1vw;line-height:1.6; }} li::before {{ content:"—";position:absolute;left:0;color:var(--c-accent);font-family:var(--f-mono); }}
    .map-row {{ display:grid;grid-template-columns:1fr .18fr 1.2fr .18fr 1.1fr .18fr 1.2fr .18fr 1fr .18fr 1.25fr .18fr 1fr;align-items:center;gap:.75vw; }} .map-node {{ min-height:22vh;border:1px solid var(--c-border);padding:2vh 1.15vw;display:flex;flex-direction:column;justify-content:center; }} .map-node b {{ color:var(--c-accent);font-size:1.35vw;margin-bottom:1vh; }} .map-node span {{ color:var(--c-fg-2);line-height:1.5;font-size:.9vw; }} .map-arrow {{ color:var(--c-accent);text-align:center;font-size:1.4vw; }}
    .flow {{ display:grid;grid-template-columns:repeat(3,1fr);gap:2.1vh 2vw; }} .flow-step {{ border-top:2px solid var(--c-accent);padding:1.6vh 1.2vw 0 0;min-height:15vh; }} .flow-step span {{ font-size:2.4vw;color:var(--c-accent);line-height:1;font-weight:700; }} .flow-step b {{ display:block;font-size:1.3vw;margin:.7vh 0; }} .flow-step p {{ margin:0;color:var(--c-fg-2);font-size:.9vw;line-height:1.5; }} .light .flow-step p {{ color:var(--c-fg-light-2); }}
    #nav {{ position:fixed;right:2.2vw;bottom:2.2vh;display:flex;align-items:center;gap:.55vw;z-index:5; }} #nav button {{ width:8px;height:8px;border-radius:999px;border:1px solid var(--c-accent);background:transparent;padding:0;cursor:pointer; }} #nav button.active {{ background:var(--c-accent); }} #counter {{ font-family:var(--f-mono);color:var(--c-accent);font-size:.8vw;margin-left:.6vw; }}
  </style>
</head>
<body>
  <div id="deck">{slide_markup}</div>
  <div id="nav"><div id="dots"></div><span id="counter"></span></div>
  <script>
    (() => {{ const deck=document.getElementById("deck"); const slides=[...document.querySelectorAll(".slide")]; const dots=document.getElementById("dots"); const counter=document.getElementById("counter"); let current=0; slides.forEach((_,i)=>{{const b=document.createElement("button"); b.addEventListener("click",()=>go(i)); dots.appendChild(b);}}); function go(i){{current=Math.max(0,Math.min(slides.length-1,i)); deck.style.transform=`translateX(-${{current}}00vw)`; [...dots.children].forEach((b,idx)=>b.classList.toggle("active",idx===current)); counter.textContent=`${{current+1}} / ${{slides.length}}`;}} document.addEventListener("keydown",(e)=>{{if(["ArrowRight","ArrowDown"," "].includes(e.key)){{e.preventDefault();go(current+1);}} if(["ArrowLeft","ArrowUp"].includes(e.key)){{e.preventDefault();go(current-1);}} if(e.key==="Home")go(0); if(e.key==="End")go(slides.length-1);}}); go(0); }})();
  </script>
</body>
</html>
"""
    out = HTML_DIR / "index.html"
    out.write_text(html, encoding="utf-8")
    return out


PPT_DECK_ZH = [
    {"kind": "cover", "theme": "dark", "section": "架构总览", "title": "小小雅思技术架构图", "subtitle": "Vue 3 + Pinia + 原创 IELTS 内容 + Supabase Auth/Postgres/RPC/Edge Functions + DeepSeek/Gemini 评分。", "stats": FACTS_ZH[:4]},
    {"kind": "stats", "theme": "light", "section": "仓库事实", "title": "这个 repo 已经是完整产品面，不是前端 scaffold。", "subtitle": "当前代码包含登录、云端私有数据、AI Edge Functions、RLS 迁移和生产部署说明。", "stats": FACTS_ZH},
    {"kind": "system", "theme": "dark", "section": "系统", "title": "完整运行时拓扑", "subtitle": "浏览器运行时经过 stores 和 services，再进入 Supabase 与模型 providers。", "nodes": [("学习者", "Browser"), ("Vue app", "main、App、router、pages"), ("Pinia", "auth、dashboard、skills、mockExam"), ("Services", "data、scoring、content、audio"), ("Supabase", "Auth、tables、RPC、Edge"), ("Providers", "DeepSeek、Gemini")]},
    {"kind": "columns", "theme": "light", "section": "前端", "title": "前端模块架构", "subtitle": "Route pages 贴近领域流程；stores 协调服务边界和持久化。", "columns": [("入口/shell", ["main.ts", "App.vue", "router/index.ts", "SidebarNav + BottomNav"]), ("Pages", ["dashboard", "diagnostic", "plan/library", "L/R/W/S", "mock-tests/review"]), ("Components", ["audio player", "exam answer sheet", "rubric panels", "recorder", "gamification widgets"])]},
    {"kind": "columns", "theme": "dark", "section": "状态", "title": "Pinia stores 是产品状态骨架。", "subtitle": "高层调用关系是 route/page -> component -> store -> service。", "columns": [("身份与进度", ["supabase-auth", "dashboard", "flashcard", "gamification"]), ("技能模块", ["listening", "reading", "writing", "speaking"]), ("模考编排", ["mockExam", "L -> R -> W -> S", "snapshot/restore", "draft result submit"])]},
    {"kind": "columns", "theme": "light", "section": "服务", "title": "Services 隔离易变部分和外部边界。", "subtitle": "数据、评分、内容、音频、i18n、奖励和本地诊断都有明确 seam。", "columns": [("Data", ["dataService", "Supabase client", "profile/progress", "attempt/session stats"]), ("Scoring", ["scoring.ts", "speakingScoring.ts", "objectiveAnswerKeys", "diagnosticScoring"]), ("Runtime utilities", ["contentLibrary", "privateStudyPlan", "media/audio", "i18n/theme/rewards"])]},
    {"kind": "flow", "theme": "dark", "section": "AI 评分", "title": "AI 评分必须登录、claim quota、路由 provider、校准并记录。", "subtitle": "写作用 DeepSeek 主模型和 Gemini 备用；口语使用 Gemini audio。", "steps": [("客户端提交", "essay 或 WAV/base64"), ("Auth 校验", "Supabase bearer token"), ("Quota claim", "claim_ai_request RPC"), ("Provider call", "DeepSeek / Gemini"), ("Calibration", "@ielts/scoring caps"), ("Finish log", "finish_ai_request RPC")]},
    {"kind": "flow", "theme": "light", "section": "模考流程", "title": "客观题评分和完整模考独立但协同。", "subtitle": "L/R 客观题开发环境可本地评分；mockExam 协调四科。", "steps": [("Objective branch", "local dev or Edge Function"), ("Normalize", "NFKC、punctuation、case"), ("Mock start", "configure L/R/W/S stores"), ("Progression", "L -> R -> W -> S"), ("Snapshot", "persist active module"), ("Submit", "mock bands + weaknesses")]},
    {"kind": "columns", "theme": "dark", "section": "后端", "title": "Supabase 负责身份、私有数据和服务端强制约束。", "subtitle": "RLS 保护直接表访问；RPC 和 Edge Functions 处理敏感写入。", "columns": [("Tables", [item[0] for item in TABLES_ZH[:5]]), ("More tables", [item[0] for item in TABLES_ZH[5:]]), ("RPC/functions", ["record_study_session", "get_learning_stats", "claim/finish_ai_request", "score-writing / speaking", "ielts-objective / health"])]},
    {"kind": "columns", "theme": "light", "section": "运维", "title": "内容、部署和测试补全运行图。", "subtitle": "应用内置原创/生成内容，并把前端 env 与 provider secrets 分开。", "columns": [("Content", ["src/content modules", "source registry", "48 MP3 assets", "800 vocab chunks"]), ("Deployment", ["EdgeOne/Vercel", "hash routing default", "Supabase Edge secrets", "static dist output"]), ("Validation", ["vue-tsc", "Vitest", "Playwright", "Vite build", "AI eval harness"])]},
    {"kind": "columns", "theme": "dark", "section": "设计决策", "title": "未来修改需要保留这些架构约束。", "subtitle": "这些是后续迭代最容易踩错的地方。", "columns": [("Auth/data", GOTCHAS_PPT_ZH[:4]), ("Scoring/exam", GOTCHAS_PPT_ZH[4:7]), ("Content/deploy", GOTCHAS_PPT_ZH[7:])]},
]


def build_ppt_modules_zh() -> None:
    base.OUT_ROOT = OUT_ROOT
    base.DOC_DIR = DOC_DIR
    base.HTML_DIR = HTML_DIR
    base.PRES_DIR = PRES_DIR
    base.SLIDES_DIR = SLIDES_DIR
    base.ASSET_DIR = ASSET_DIR
    base.QA_DIR = QA_DIR
    base.PLAN_DIR = PLAN_DIR
    base.GENERATED_DATE = GENERATED_DATE
    base.FACTS = FACTS_ZH
    base.TABLES = TABLES_ZH
    base.GOTCHAS = GOTCHAS_ZH
    base.PPT_DECK = PPT_DECK_ZH
    base.HTML_FOOTER = "小小雅思架构图"
    base.PPT_FOOTER = "小小雅思架构图"
    base.PPT_TITLE_FACE = "Microsoft YaHei"
    base.PPT_BODY_FACE = "Microsoft YaHei"
    base.PPT_MONO_FACE = "Microsoft YaHei"
    base.PPT_ARROW_TEXT = "→"
    base.build_ppt_modules()
    PLAN_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)
    (PLAN_DIR / "profile-plan.md").write_text("Profile: engineering-platform。中文版沿用 Signal 模板语言，中文字体折叠为 Microsoft YaHei。\n", encoding="utf-8")
    (QA_DIR / "comeback-scorecard.txt").write_text("中文 PPTX：engineering-platform profile；Signal visual system；native editable artifact-tool text/shapes。\n", encoding="utf-8")


def main() -> None:
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    diagram = ASSET_DIR / "xiaoxiao-ielts-system-architecture.zh-CN.png"
    create_architecture_png_zh(diagram)
    docx = build_docx_zh(diagram)
    html = build_html_zh()
    build_ppt_modules_zh()
    manifest = {
        "generated_date": GENERATED_DATE,
        "language": "zh-CN",
        "diagram": str(diagram),
        "docx": str(docx),
        "html": str(html),
        "ppt_slides_dir": str(SLIDES_DIR),
        "ppt_workspace": str(PRES_DIR),
    }
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    (OUT_ROOT / "architecture-artifacts-manifest.zh-CN.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
