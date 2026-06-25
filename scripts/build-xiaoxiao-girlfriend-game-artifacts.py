from __future__ import annotations

import importlib.util
import json
import textwrap
from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
BASE_SCRIPT = ROOT / "scripts" / "build-xiaoxiao-architecture-artifacts.py"
spec = importlib.util.spec_from_file_location("xiaoxiao_arch_base", BASE_SCRIPT)
base = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(base)

GENERATED_DATE = date(2026, 6, 3).isoformat()

GIRLFRIEND_ROOT = ROOT / "outputs" / "manual-20260603-girlfriend-explainer"
GAME_ROOT = ROOT / "outputs" / "manual-20260603-game-platform-plan"

DOC_COLORS = {
    "forest": "#17352F",
    "leaf": "#2F6B55",
    "sky": "#DDEAF1",
    "paper": "#F7F1E3",
    "harvest": "#D89A3D",
    "coral": "#D9794F",
    "ink": "#1F2A27",
    "muted": "#66736B",
    "line": "#B8C7B4",
    "fill": "#F4F7EF",
}

PPT_COLORS = {
    "navy": "#17352F",
    "navy_alt": "#23443D",
    "cream": "#F7F1E3",
    "cream_alt": "#DDEAF1",
    "ink": "#1F2A27",
    "muted": "#66736B",
    "warm": "#F6ECD2",
    "muted_dark": "#BFD3C7",
    "gold": "#D9794F",
    "border": "#36534B",
    "border_light": "#B8C7B4",
    "blue": "#2E74B5",
    "blue_dark": "#1F4D78",
}

TECH_GLOSSARY = [
    ("前端 frontend", "用户实际看到、点击、输入的界面。"),
    ("后端 backend", "在用户看不见的地方保存数据、检查权限、处理 AI 请求的部分。"),
    ("数据库 database", "像学习档案柜，保存用户资料、练习记录、错题、分数和奖励。"),
    ("Supabase", "这套 app 使用的云端后端，负责登录、数据表、权限和云函数。"),
    ("Pinia store", "前端的状态记事本，负责记住当前用户、任务、分数和练习进度。"),
    ("Edge Function", "部署在云端的小函数，用来安全地调用 AI、检查登录和记录请求。"),
]

CURRENT_FEATURES = [
    ("每日仪表盘", "把今天该做的任务、弱项、连续学习和下一步建议放在首页。"),
    ("学习计划", "根据目标分数、考试日期和薄弱技能生成每天的练习安排。"),
    ("听力 / 阅读", "提供练习、答案提交、复盘和客观题评分。"),
    ("写作 / 口语", "让用户提交作文或录音，并通过 AI 获得 IELTS rubric 反馈。"),
    ("完整模考", "把听、读、写、说串成一套完整 IELTS 模拟考试流程。"),
    ("复盘 / 卡片 / 奖励", "记录错题、安排间隔复习、给 XP、徽章、奖励和连续学习修复。"),
]

BUILDING_MAP = [
    ("广场", "Dashboard", "看今日任务、进度、连续学习和下一步行动。"),
    ("计划小屋", "Plan", "把目标分数和考试日期变成每周/每日路线。"),
    ("听力馆", "Listening", "进入音频任务、选择 section、答题和复盘。"),
    ("阅读图书馆", "Reading", "进入 passage、计时阅读、提交答案和复盘。"),
    ("写作工作室", "Writing", "写 Task 1 / Task 2，拿 AI rubric 反馈。"),
    ("口语屋", "Speaking", "准备 cue card、录音、转写、拿 AI 反馈。"),
    ("模拟考中心", "Mock tests", "按 L -> R -> W -> S 完成整套考试。"),
    ("复盘塔", "Review / Flashcards", "错题、单词卡片、薄弱点和再次训练。"),
    ("AI 导师小屋", "Coach", "把学习记录翻译成建议和下一步策略。"),
]

MVP_PHASES = [
    ("Phase 0", "可走动小镇原型", "只验证控制角色、进入建筑、返回广场和任务弹窗。"),
    ("Phase 1", "现有功能换壳", "把听说读写、模考、复盘包装成建筑入口，不重写核心逻辑。"),
    ("Phase 2", "学习循环成型", "加入任务、奖励、等级、AI 导师和每日路线。"),
    ("Phase 3", "长期留存系统", "加入剧情、季节、收藏、社交或排行榜等可选系统。"),
]

REPORT_DECISIONS = [
    ("产品形态", "先做“学习小镇壳层”，不是先做大而全 RPG。"),
    ("主技术路线", "Vue 3 + Phaser 3 + Pinia + 现有 Supabase；移动端用 Capacitor 封装同一套 web bundle。"),
    ("后端边界", "保留 Supabase Auth、Postgres、RLS、RPC、Edge Functions 和现有 AI provider 路由。"),
    ("迁移策略", "先把现有学习功能包装成建筑入口，再逐步整理 game shell、任务、奖励和世界状态。"),
    ("商业边界", "不做体力、抽卡、失败复活券；优先 AI 配额订阅、模考包、装饰性皮肤和 B2B 机构版。"),
]

DETAILED_BUILDING_MAP = [
    ("/login", "小镇车站 / 城门", "站务员", "邮箱登录、注册", "新手登镇、命名、角色外观"),
    ("/", "中央广场", "镇长、任务板、邮差", "今日任务、进度、连续学习", "日常 hub、任务标记、下一步推荐"),
    ("/diagnostic", "评测观测台", "考官 / 测评员", "诊断与估分", "入镇测评、建筑等级和难度起点"),
    ("/plan", "计划小屋", "学习顾问", "目标分数、考试日期、计划", "路线图、倒计时、周目标地图针"),
    ("/library", "档案馆", "管理员 / 馆员", "内容库、来源索引", "资料解锁、收藏目录、知识档案点"),
    ("/listening", "听力馆 / 广播站", "播音员", "音频任务、section、答题", "修复广播、回声碎片、广播委托"),
    ("/reading", "阅读图书馆", "图书管理员", "passage、计时、提交答案", "书架探索、馆藏修复、限时挑战"),
    ("/writing", "写作工作室 / 编辑部", "编辑 / 主编", "Task 1/2、AI rubric", "镇报投稿、评级、改稿支线"),
    ("/speaking", "口语屋 / 会客亭", "旅人 / 口语教练", "cue card、录音、转写", "旅人对话、信心条、口语委托"),
    ("/mock-tests", "模拟考中心", "监考官", "L/R/W/S 完整模考", "考试日、阶段执照、勋章墙"),
    ("/review", "复盘塔", "档案守护者", "错题、弱点、复盘", "失误档案室、暗门任务"),
    ("/flashcards", "记忆温室 / 词汇花园", "园丁", "flashcards、间隔复习", "词汇植物成熟、复习收获"),
    ("/coach", "AI 导师小屋", "导师 / 顾问", "学习建议、弱点总结", "导师来信、个性化任务"),
    ("/profile", "玩家小屋 / 学籍册", "管家 / 书吏", "资料、目标、偏好", "角色房间、收藏展示、学籍册"),
    ("/settings", "镇政厅 / 医务室", "镇务员", "设置、AI health、权限", "同步状态、AI 状态和设备检查"),
    ("/streak-repair", "时钟塔 / 恢复神龛", "守时人", "连续学习修复", "补做任务后恢复节奏"),
]

PROGRESSION_SYSTEMS = [
    ("角色等级", "study_sessions、学习统计、XP", "头像边框、动作特效、称号", "只表现投入，不单独代表能力。"),
    ("技能熟练度", "诊断、客观题准确率、writing/speaking rubric、mock 结果", "建筑升级、挑战难度、区域解锁", "解锁主要看掌握度，不看纯刷时长。"),
    ("连续学习", "streak 与 streak repair", "作物开花、广场节庆、日历连签", "允许修复，但必须有真实补做动作。"),
    ("复盘深度", "error_logs、flashcards", "复盘塔层数、档案馆完成度", "复盘收益高于无脑重复刷题。"),
    ("AI 导师关系", "coach 使用频率、阶段提升", "对话分支、个性化建议、特别任务", "解释为什么下一步是它。"),
    ("模考阶梯", "mock_results", "考试中心勋章、阶段执照、赛季评价", "模考是节律器，不是天天主玩法。"),
]

PLATFORM_STACK = [
    ("Web / PWA", "Vue 3 + Vite + Pinia + Phaser 3 + Vue I18n", "主战场；复用现有页面、stores、services、内容和测试体系。"),
    ("Android", "同一套 Vue/Phaser bundle + Capacitor", "补原生录音、通知、文件插件，适合快速上 Play 内测。"),
    ("iOS", "同一套 Vue/Phaser bundle + Capacitor + TestFlight", "录音、后台恢复、推送按原生能力补齐，不先重写 Swift/Unity。"),
    ("后续桌面端", "先 Web build；验证后再看 Tauri/Electron/Steam", "Phase 3 以后再考虑，不和 MVP 抢资源。"),
    ("后续原生游戏端", "Godot 4 调同一套 Supabase API", "如果后续要更强地图、动画和剧情，可作为 richer client 备选。"),
]

GAME_SHELL_MODULES = [
    ("scenes", "TownScene、PlazaScene、InteriorTransitionScene", "负责小镇、广场和建筑切换，不承载 IELTS 业务逻辑。"),
    ("entities", "npc、portal、questMarker", "负责 NPC、入口门、任务标记等可交互物件。"),
    ("stores", "gameWorld、quests、townProgress、cosmetics", "记录世界状态、任务实例、建筑解锁和装饰解锁。"),
    ("adapters", "routerBridge、progressBridge、aiBridge、authBridge", "把游戏世界连接到现有路由、学习进度、AI 反馈和登录。"),
    ("services", "questGenerator、rewardService、teleportService、telemetryService", "生成任务、发奖励、传送、记录行为事件。"),
]

WORLD_DATA_TABLES = [
    ("world_profiles", "玩家世界档案、角色外观、当前小镇版本。"),
    ("building_unlocks", "建筑是否开放、等级、开放原因和时间。"),
    ("npc_relationships", "NPC 对话进度、导师关系、特殊任务状态。"),
    ("quest_instances", "每日/阶段任务实例、event_id、完成状态、奖励状态。"),
    ("inventory_items", "装饰、材料、收藏品等不影响分数的物品。"),
    ("cosmetic_unlocks", "皮肤、头像边框、建筑装饰等展示型解锁。"),
    ("last_known_spawn", "用户上次所在位置，用于跨设备恢复。"),
]

ROADMAP_BUDGET = [
    ("Phase 0 原型验证", "4-6 周 / 2-3 PM", "广场、移动、碰撞、4 个建筑入口、返回逻辑、HUD 雏形", "约 ¥8-32 万"),
    ("Phase 1 现有功能换壳", "8-10 周 / 5-6 PM", "听说读写、模考、复盘接入建筑内部壳，NPC 对话，基础奖励", "约 ¥18-70 万"),
    ("Phase 2 成长与跨平台", "10-12 周 / 8-9 PM", "任务系统、Town Progress、账号绑定、Capacitor、基础分析", "约 ¥28-100 万"),
    ("MVP 合计", "22-28 周 / 15-18 PM", "可上线的 web + Android/iOS 游戏化学习平台", "约 ¥54-202 万"),
    ("Phase 3 长期留存", "12-16 周 / 6-10 PM", "剧情线、赛季、收藏、装饰、桌面端或 richer client 试点", "约 ¥20-110 万"),
]

RISK_REGISTER = [
    ("范围失控", "地图、NPC、剧情、奖励、装修、社交都很诱人。", "只做单人小镇、单地图、建筑入口，不做战斗与社交。"),
    ("游戏感盖过学习", "用户可能只追奖励，不认真练习。", "XP 与解锁绑定完成质量、正确率、复盘和模考结果。"),
    ("移动端性能与录音", "Phaser、音频、录音和路由切换同时发生。", "先 web 压测，再上 Capacitor；录音链路做专项 QA。"),
    ("奖励刷取", "多端切换、弱网重试、重复提交可能导致奖励重复。", "所有奖励更新统一走幂等 RPC / event_id。"),
    ("AI 成本与延迟", "游戏化提高进入率，写作口语请求可能变多。", "保留 quota、冷却、排队、日配额和订阅层。"),
    ("版权与素材", "参考现成游戏或 IELTS 官方素材会带来法务风险。", "角色、建筑、UI、音效全部自制或使用授权素材。"),
    ("团队技能断层", "Web 团队突然做重型 game engineering 会慢。", "选 Phaser，不选 Unity；让前端团队继续写前端。"),
]

ASSET_SCOPE = [
    ("地图与 tileset", "1 张主镇地图 + 少量室内；Tiled JSON；地面/建筑/遮挡/交互分层。"),
    ("玩家角色", "1 套可自定义主角，idle/walk/emote；先做 4 向，后续再扩 8 向。"),
    ("NPC", "10-15 名关键 NPC，带静态头像、名字牌和清晰职责。"),
    ("建筑内饰", "听力馆、图书馆、写作室、口语屋、模考中心、复盘塔、计划屋、导师屋。"),
    ("UI 资产", "对话框、任务板、地图标记、奖励弹窗、徽章、进度条、行动栏。"),
    ("音频与特效", "6-10 段环境 loop、20-30 个 SFX、门进入、奖励闪光、升级和 NPC 气泡。"),
]

VALIDATION_METRICS = [
    ("首日理解", "新用户 90 秒内进入第一个建筑。"),
    ("首日学习", "第一天至少完成一个带反馈的任务。"),
    ("次日回访", "Day 2 return 提升，用户知道回来做什么。"),
    ("七日质量", "Day 7 完成复盘塔或模拟考中心任务。"),
    ("学习真实度", "奖励发放能回溯到真实练习、正确率、rubric 或复盘记录。"),
    ("设备稳定性", "低端 Android、iPhone、弱网、录音中断、锁屏恢复和横竖屏切换通过专项 QA。"),
]

BUSINESS_MODEL = [
    ("免费层", "小镇探索、基础学习、有限 AI 次数、部分模拟考。"),
    ("订阅层", "更高 AI 配额、更强 AI 导师、考试冲刺 season、进阶分析。"),
    ("内容包", "模拟考包、主题训练包、阶段冲刺包。"),
    ("装饰付费", "只卖皮肤、房间、建筑装饰，不卖提分快捷方式。"),
    ("B2B 机构版", "班级管理、老师看板、作业/模考安排、机构统计。"),
]


def rgb(value: str) -> RGBColor:
    return RGBColor(*base.hex_to_rgb(value))


def set_run_font(run, name: str = "Microsoft YaHei", size: float | None = None, color: str | None = None, bold: bool | None = None) -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = rgb(color)
    if bold is not None:
        run.bold = bold


def configure_doc(doc: Document, running_header: str) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    normal.font.name = "Microsoft YaHei"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    normal.font.size = Pt(11)
    normal.font.color.rgb = rgb(DOC_COLORS["ink"])
    normal.paragraph_format.space_after = Pt(8)
    normal.paragraph_format.line_spacing = 1.333

    for style_name, size, color, before, after in [
        ("Heading 1", 16, DOC_COLORS["leaf"], 18, 10),
        ("Heading 2", 13, DOC_COLORS["leaf"], 12, 6),
        ("Heading 3", 12, DOC_COLORS["forest"], 8, 4),
    ]:
        style = doc.styles[style_name]
        style.font.name = "Microsoft YaHei"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
        style.font.size = Pt(size)
        style.font.color.rgb = rgb(color)
        style.font.bold = True
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    list_style = doc.styles["List Bullet"]
    list_style.font.name = "Microsoft YaHei"
    list_style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    list_style.paragraph_format.left_indent = Inches(0.375)
    list_style.paragraph_format.first_line_indent = Inches(-0.194)
    list_style.paragraph_format.space_after = Pt(4)
    list_style.paragraph_format.line_spacing = 1.208

    header = section.header.paragraphs[0]
    header.text = running_header
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        set_run_font(run, size=8, color=DOC_COLORS["muted"])

    footer = section.footer.paragraphs[0]
    footer.text = f"生成日期 {GENERATED_DATE} | 小小雅思"
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in footer.runs:
        set_run_font(run, size=8, color=DOC_COLORS["muted"])


def add_title_block(doc: Document, kicker: str, title_text: str, subtitle: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(36)
    p.paragraph_format.space_after = Pt(12)
    run = p.add_run(kicker)
    set_run_font(run, size=10, color=DOC_COLORS["coral"], bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(10)
    run = p.add_run(title_text)
    set_run_font(run, size=26, color=DOC_COLORS["forest"], bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(28)
    run = p.add_run(subtitle)
    set_run_font(run, size=12.5, color=DOC_COLORS["muted"], bold=False)


def add_para(doc: Document, text: str, *, bold: bool = False) -> None:
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, bold=bold)


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        run = p.add_run(item)
        set_run_font(run)


def add_callout(doc: Document, title: str, body: str) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    p_pr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), DOC_COLORS["fill"].lstrip("#"))
    p_pr.append(shd)
    run = p.add_run(title)
    set_run_font(run, size=11, color=DOC_COLORS["forest"], bold=True)
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(8)
    run = p.add_run(body)
    set_run_font(run, size=10.5, color=DOC_COLORS["ink"])


def mark_header_row(table) -> None:
    tr_pr = table.rows[0]._tr.get_or_add_trPr()
    if tr_pr.find(qn("w:tblHeader")) is None:
        tbl_header = OxmlElement("w:tblHeader")
        tbl_header.set(qn("w:val"), "true")
        tr_pr.append(tbl_header)


def set_picture_alt(inline_shape, title: str, descr: str) -> None:
    doc_pr = inline_shape._inline.docPr
    doc_pr.set("title", title)
    doc_pr.set("descr", descr)


def add_table(doc: Document, headers: list[str], rows: list[tuple[str, ...]], widths: list[float]) -> None:
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    base.set_table_width(table, widths)
    mark_header_row(table)
    for idx, header in enumerate(headers):
        cell = table.rows[0].cells[idx]
        cell.text = header
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        base.set_cell_shading(cell, DOC_COLORS["forest"])
        for paragraph in cell.paragraphs:
            paragraph.paragraph_format.space_after = Pt(2)
            for run in paragraph.runs:
                set_run_font(run, size=9.5, color="#FFFFFF", bold=True)
    for row_data in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row_data):
            cells[idx].text = value
            cells[idx].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
            for paragraph in cells[idx].paragraphs:
                paragraph.paragraph_format.space_after = Pt(2)
                for run in paragraph.runs:
                    set_run_font(run, size=9.2, color=DOC_COLORS["ink"])
    base.set_table_width(table, widths)


def apply_all_fonts(doc: Document) -> None:
    for paragraph in doc.paragraphs:
        for run in paragraph.runs:
            set_run_font(run)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        if run.font.color.rgb is None:
                            set_run_font(run)
                        else:
                            set_run_font(run)


def wrap_cjk(text: str, limit: int) -> list[str]:
    chunks: list[str] = []
    current = ""
    for char in text:
        current += char
        if len(current) >= limit:
            chunks.append(current.strip())
            current = ""
    if current.strip():
        chunks.append(current.strip())
    return chunks or [text]


def draw_label(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, *, size: int, color: str, bold: bool = False, max_chars: int = 18) -> None:
    x, y = xy
    font_obj = base.font(size, bold)
    for line in wrap_cjk(text, max_chars):
        draw.text((x, y), line, fill=base.hex_to_rgb(color), font=font_obj)
        y += size + 9


def rounded_box(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], title: str, body: str, fill: str, outline: str) -> None:
    x1, y1, x2, y2 = box
    draw.rounded_rectangle(box, radius=22, fill=base.hex_to_rgb(fill), outline=base.hex_to_rgb(outline), width=3)
    draw_label(draw, (x1 + 24, y1 + 20), title, size=30, color=DOC_COLORS["forest"], bold=True, max_chars=12)
    draw_label(draw, (x1 + 24, y1 + 68), body, size=20, color=DOC_COLORS["muted"], max_chars=16)


def centered_text(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], text: str, *, size: int, color: str, bold: bool = False) -> None:
    font_obj = base.font(size, bold)
    x1, y1, x2, y2 = box
    lines = wrap_cjk(text, max(4, int((x2 - x1) / (size * 0.9))))
    line_height = size + 8
    total_height = line_height * len(lines)
    y = y1 + ((y2 - y1) - total_height) / 2
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font_obj)
        x = x1 + ((x2 - x1) - (bbox[2] - bbox[0])) / 2
        draw.text((x, y), line, fill=base.hex_to_rgb(color), font=font_obj)
        y += line_height


def draw_soft_shadow(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], radius: int = 18) -> None:
    x1, y1, x2, y2 = box
    draw.rounded_rectangle((x1 + 8, y1 + 8, x2 + 8, y2 + 8), radius=radius, fill=(202, 193, 171))


def draw_flow_card(
    draw: ImageDraw.ImageDraw,
    box: tuple[int, int, int, int],
    index: str,
    title: str,
    body: str,
    *,
    fill: str,
    accent: str = DOC_COLORS["coral"],
) -> None:
    x1, y1, x2, y2 = box
    draw_soft_shadow(draw, box, radius=20)
    draw.rounded_rectangle(box, radius=20, fill=base.hex_to_rgb(fill), outline=base.hex_to_rgb(DOC_COLORS["line"]), width=3)
    draw.ellipse((x1 + 22, y1 + 22, x1 + 70, y1 + 70), fill=base.hex_to_rgb(accent))
    centered_text(draw, (x1 + 22, y1 + 22, x1 + 70, y1 + 70), index, size=20, color="#FFFFFF", bold=True)
    draw_label(draw, (x1 + 88, y1 + 24), title, size=28, color=DOC_COLORS["forest"], bold=True, max_chars=9)
    draw_label(draw, (x1 + 88, y1 + 76), body, size=19, color=DOC_COLORS["muted"], max_chars=17)


def draw_arrow_between(draw: ImageDraw.ImageDraw, start: tuple[int, int], end: tuple[int, int], color: str = DOC_COLORS["coral"]) -> None:
    base.arrow(draw, start, end, color)


def create_current_app_story_diagram(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (2200, 1260), base.hex_to_rgb(DOC_COLORS["paper"]))
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 2200, 132), fill=base.hex_to_rgb(DOC_COLORS["forest"]))
    draw_label(draw, (76, 38), "现在的小小雅思：一次学习任务如何被完成、记录、反馈", size=44, color="#FFFFFF", bold=True, max_chars=48)
    draw_label(draw, (76, 150), "从用户视角看很简单；背后实际经过界面、状态、服务、云端和 AI 五个层次。", size=25, color=DOC_COLORS["muted"], max_chars=44)

    lane_data = [
        ("用户体验", 250, "#DDEAF1"),
        ("App 界面", 440, "#F7F7F1"),
        ("状态与服务", 630, "#EEF5EA"),
        ("云端与 AI", 820, "#F7F7F1"),
    ]
    for label, top, fill in lane_data:
        draw.rounded_rectangle((70, top, 2130, top + 150), radius=18, fill=base.hex_to_rgb(fill), outline=base.hex_to_rgb("#D7D1BF"), width=2)
        draw_label(draw, (100, top + 48), label, size=26, color=DOC_COLORS["forest"], bold=True, max_chars=6)

    cards = [
        ((270, 245, 570, 395), "01", "打开 App", "今日任务、计划入口", DOC_COLORS["sky"]),
        ((680, 435, 980, 585), "02", "进入练习", "听读写说或模考", "#FFFFFF"),
        ((1090, 625, 1390, 775), "03", "记住状态", "Pinia 记录进度", DOC_COLORS["fill"]),
        ((1500, 625, 1800, 775), "04", "服务分流", "内容、音频、评分", "#FFFFFF"),
        ((1500, 815, 1800, 965), "05", "云端保存", "Supabase 表/RPC", "#FFFFFF"),
        ((1090, 815, 1390, 965), "06", "AI 批改", "云函数调模型", "#FFFFFF"),
        ((680, 815, 980, 965), "07", "回到下一步", "任务/XP/复盘更新", DOC_COLORS["sky"]),
    ]
    for box, index, title, body, fill in cards:
        draw_flow_card(draw, box, index, title, body, fill=fill)

    connectors = [
        ((570, 320), (680, 510)),
        ((980, 510), (1090, 700)),
        ((1390, 700), (1500, 700)),
        ((1650, 775), (1650, 815)),
        ((1500, 890), (1390, 890)),
        ((1090, 890), (980, 890)),
        ((830, 815), (420, 395)),
    ]
    for start, end in connectors:
        draw_arrow_between(draw, start, end)
    draw_label(draw, (270, 1050), "关键点：游戏化重构不需要推倒这些学习链路；第一版可以只把入口和反馈方式变得更像一个可探索的小镇。", size=29, color=DOC_COLORS["forest"], bold=True, max_chars=46)
    image.save(path)


def create_town_map(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (2200, 1320), base.hex_to_rgb("#DDEAF1"))
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 880, 2200, 1320), fill=base.hex_to_rgb("#BFD8AF"))
    draw.rectangle((0, 0, 2200, 132), fill=base.hex_to_rgb(DOC_COLORS["forest"]))
    draw_label(draw, (76, 38), "未来概念：IELTS 学习小镇地图", size=44, color="#FFFFFF", bold=True, max_chars=40)
    draw_label(draw, (76, 156), "中央广场承接今日任务；建筑是现有功能入口；路径表达学习动线，不再用杂乱箭头。", size=25, color=DOC_COLORS["muted"], max_chars=50)

    # Roads first, so buildings sit cleanly on top.
    road = base.hex_to_rgb("#E8D2A6")
    road_edge = base.hex_to_rgb("#C9A974")
    draw.rounded_rectangle((320, 602, 1880, 720), radius=42, fill=road, outline=road_edge, width=5)
    draw.rounded_rectangle((1030, 310, 1170, 1090), radius=42, fill=road, outline=road_edge, width=5)
    draw.rounded_rectangle((610, 370, 1590, 1030), radius=56, outline=road_edge, width=16)

    def tree(cx: int, cy: int) -> None:
        draw.ellipse((cx - 28, cy - 36, cx + 28, cy + 20), fill=base.hex_to_rgb("#4E8B63"), outline=base.hex_to_rgb(DOC_COLORS["forest"]), width=2)
        draw.rectangle((cx - 6, cy + 12, cx + 6, cy + 45), fill=base.hex_to_rgb("#8A5E36"))

    for cx, cy in [(210, 1010), (250, 340), (1970, 980), (1900, 300), (520, 1060), (1660, 1080), (500, 260), (1740, 245)]:
        tree(cx, cy)

    def building(x: int, y: int, title: str, subtitle: str, fill: str, roof: str) -> None:
        draw.polygon([(x + 20, y + 80), (x + 145, y), (x + 270, y + 80)], fill=base.hex_to_rgb(roof), outline=base.hex_to_rgb(DOC_COLORS["forest"]))
        draw.rounded_rectangle((x, y + 70, x + 290, y + 250), radius=18, fill=base.hex_to_rgb(fill), outline=base.hex_to_rgb(DOC_COLORS["forest"]), width=4)
        draw.rectangle((x + 126, y + 165, x + 164, y + 250), fill=base.hex_to_rgb("#F7F1E3"), outline=base.hex_to_rgb(DOC_COLORS["forest"]))
        draw_label(draw, (x + 28, y + 98), title, size=28, color=DOC_COLORS["forest"], bold=True, max_chars=8)
        draw_label(draw, (x + 28, y + 140), subtitle, size=18, color=DOC_COLORS["muted"], max_chars=12)

    building(210, 360, "听力馆", "音频跟听", "#8EC6C1", "#D9794F")
    building(650, 250, "阅读图书馆", "限时阅读", "#A8C686", "#D89A3D")
    building(1260, 260, "写作工作室", "作文批改", "#F4B183", "#D9794F")
    building(1680, 390, "口语屋", "录音反馈", "#E5A4CB", "#D89A3D")
    building(520, 790, "模拟考中心", "全流程考试", "#D89A3D", "#C4633D")
    building(1430, 800, "复盘塔", "错题卡片", "#9BB7D4", "#C4633D")

    draw.rounded_rectangle((930, 520, 1270, 785), radius=30, fill=base.hex_to_rgb("#F7F1E3"), outline=base.hex_to_rgb(DOC_COLORS["harvest"]), width=6)
    centered_text(draw, (950, 528, 1250, 610), "中央广场", size=35, color=DOC_COLORS["forest"], bold=True)
    draw.rounded_rectangle((1010, 635, 1190, 720), radius=12, fill=base.hex_to_rgb("#DDEAF1"), outline=base.hex_to_rgb(DOC_COLORS["forest"]), width=4)
    centered_text(draw, (1025, 642, 1175, 712), "今日任务板", size=22, color=DOC_COLORS["forest"], bold=True)
    draw.rectangle((1090, 720, 1110, 770), fill=base.hex_to_rgb("#8A5E36"))
    draw.rounded_rectangle((660, 1120, 1540, 1200), radius=26, fill=base.hex_to_rgb("#F7F1E3"), outline=base.hex_to_rgb(DOC_COLORS["line"]), width=3)
    centered_text(draw, (700, 1120, 1500, 1200), "用户控制小人物，从广场走进建筑，完成真实 IELTS 学习任务。", size=23, color=DOC_COLORS["forest"], bold=True)
    image.save(path)


def create_learning_loop(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image = Image.new("RGB", (2200, 1260), base.hex_to_rgb(DOC_COLORS["paper"]))
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 2200, 132), fill=base.hex_to_rgb(DOC_COLORS["forest"]))
    draw_label(draw, (76, 38), "核心学习循环：玩起来，但每一步都服务提分", size=44, color="#FFFFFF", bold=True, max_chars=46)
    draw_label(draw, (76, 158), "循环不是装饰：任务、反馈、奖励和解锁都必须绑定真实 IELTS 行为。", size=25, color=DOC_COLORS["muted"], max_chars=46)

    center = (1100, 660)
    draw.ellipse((890, 450, 1310, 870), fill=base.hex_to_rgb("#FFFFFF"), outline=base.hex_to_rgb(DOC_COLORS["harvest"]), width=6)
    centered_text(draw, (930, 505, 1270, 610), "学习目标", size=36, color=DOC_COLORS["forest"], bold=True)
    centered_text(draw, (930, 620, 1270, 760), "提分、坚持、知道下一步", size=27, color=DOC_COLORS["muted"], bold=True)

    steps = [
        ((160, 500, 470, 690), "01", "进入建筑", "选择技能入口", "#DDEAF1"),
        ((520, 250, 830, 440), "02", "完成练习", "听读写说或模考", "#FFFFFF"),
        ((1380, 250, 1690, 440), "03", "获得反馈", "答案和弱点建议", "#FFFFFF"),
        ((1730, 500, 2040, 690), "04", "得到奖励", "XP/徽章/升级", "#EEF5EA"),
        ((1380, 870, 1690, 1060), "05", "解锁下一步", "新任务或新难度", "#FFFFFF"),
        ((520, 870, 830, 1060), "06", "回到复盘", "错题和卡片", "#FFFFFF"),
    ]
    for box, index, title, body, fill in steps:
        draw_flow_card(draw, box, index, title, body, fill=fill)

    connectors = [
        ((470, 595), (520, 345)),
        ((830, 345), (1380, 345)),
        ((1690, 345), (1730, 595)),
        ((1885, 690), (1535, 870)),
        ((1380, 965), (830, 965)),
        ((520, 965), (315, 690)),
    ]
    for start, end in connectors:
        draw_arrow_between(draw, start, end)
    image.save(path)


def build_girlfriend_docx(story_diagram: Path, town_diagram: Path) -> Path:
    doc_dir = GIRLFRIEND_ROOT / "documents"
    doc_dir.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_doc(doc, "小小雅思是怎么做出来的")
    add_title_block(
        doc,
        "给你看的项目故事",
        "小小雅思是怎么做出来的",
        "一份非技术版说明：它现在是什么、背后怎么运转、为什么下一步适合重构成游戏化学习平台。",
    )
    add_callout(
        doc,
        "一句话版本",
        "现在的小小雅思像一个已经开起来的线上学习小店：前台负责让用户练习，仓库负责保存记录，老师负责批改，计划表负责告诉用户下一步做什么。",
    )

    doc.add_heading("1. 这个 App 想解决什么问题", level=1)
    add_para(
        doc,
        "IELTS 学习最难的地方不是只有题目，而是每天不知道该练什么、练完之后不知道自己错在哪里，也很难坚持。小小雅思现在做的事情，就是把练习、反馈、计划、复盘和一点点奖励机制放在同一个地方。"
    )
    add_para(
        doc,
        "如果用生活里的比喻，它不是一本题库，也不只是一个记分表。它更像一个小型学习工作室：用户每天进来，系统告诉他今天要做什么，练习后把结果记下来，再用 AI 或答案规则帮他看下一步应该怎么改。"
    )

    doc.add_heading("2. 用户现在能看到什么", level=1)
    add_table(doc, ["功能", "非技术解释"], CURRENT_FEATURES, [1.55, 4.95])
    add_para(
        doc,
        "这些功能现在还是以页面和菜单的方式存在。用户从导航进入不同页面，完成任务后回到仪表盘或复盘区。未来如果做成游戏，最自然的变化就是把这些页面变成小镇里的建筑。"
    )

    doc.add_heading("3. 背后其实有四层", level=1)
    add_table(
        doc,
        ["层", "像什么", "实际在做什么"],
        [
            ("前端 frontend", "店面和柜台", "用户看到的页面、按钮、输入框、音频播放器、录音器和练习界面。"),
            ("状态 store", "柜台记事本", "记住当前用户、今天任务、正在做的练习、分数、错题和奖励状态。"),
            ("后端 backend", "仓库和档案室", "保存登录信息、学习记录、模考结果、AI 请求记录和奖励记录。"),
            ("AI / 评分", "批改老师", "作文和口语会发到云端函数，再交给模型评分，最后返回 rubric 反馈。"),
        ],
        [1.35, 1.55, 4.6],
    )
    picture = doc.add_picture(str(story_diagram), width=Inches(6.5))
    set_picture_alt(picture, "现在的小小雅思流程图", "用户从 App 入口进入练习，前端状态被记住，数据保存到云端，写作和口语通过 AI 批改后回到下一步建议。")
    cap = doc.add_paragraph("图 1. 现在 App 的用户动作、状态、云端和 AI 反馈关系。")
    cap.style = doc.styles["Caption"]

    doc.add_heading("4. 一个作文练习是怎么走完的", level=1)
    add_bullets(
        doc,
        [
            "用户进入写作页面，选择 Task 1 或 Task 2，然后开始写草稿。",
            "提交后，前端会确认用户已经登录，并把作文、题目和请求编号发给云端函数。",
            "云端函数先检查权限和 AI 使用额度，再调用写作评分模型。",
            "模型返回后，系统会把反馈校准成 IELTS 半分档，并记录这次请求是否成功、用了多久、哪个模型评分。",
            "最后，页面显示总分、四项 rubric、问题原因和下一版修改建议。",
        ],
    )

    doc.add_heading("5. 为什么现在适合重构", level=1)
    add_para(
        doc,
        "现在的功能已经不少了：听力、阅读、写作、口语、模考、错题、卡片、奖励、连续学习、AI 反馈都在里面。继续用普通菜单堆功能，会越来越像一个复杂工具；但学习 app 真正重要的是让人愿意回来。"
    )
    add_callout(
        doc,
        "重构的核心不是换皮肤",
        "真正要改的是体验方式：从“我点菜单完成任务”，变成“我在一个学习世界里移动、选择、完成、反馈、升级”。这样用户更容易理解自己今天该做什么，也更容易坚持。"
    )

    doc.add_heading("6. 未来可以变成学习小镇", level=1)
    picture = doc.add_picture(str(town_diagram), width=Inches(6.5))
    set_picture_alt(picture, "未来 IELTS 学习小镇概念图", "广场连接听力馆、阅读图书馆、写作工作室、口语屋、模拟考中心和复盘塔，表示把现有页面变成可探索建筑。")
    cap = doc.add_paragraph("图 2. 原创示意：把现有页面理解成未来小镇里的建筑。")
    cap.style = doc.styles["Caption"]
    add_table(doc, ["建筑", "对应现在的功能", "用户在里面做什么"], BUILDING_MAP[:7], [1.2, 1.45, 4.85])

    doc.add_heading("7. 技术词小字典", level=1)
    add_table(doc, ["词", "一句话解释"], TECH_GLOSSARY, [1.75, 4.75])

    doc.add_heading("8. 接下来可以一起讨论什么", level=1)
    add_bullets(
        doc,
        [
            "这个学习世界应该更像温暖小镇、冒险地图，还是学校/学院？",
            "用户一开始应该先看到角色、小镇，还是先看到今日任务？",
            "奖励应该是装饰、等级、剧情，还是更实用的学习成就？",
            "第一版只做可走动入口，还是一开始就做完整任务系统？",
        ],
    )
    apply_all_fonts(doc)
    out = doc_dir / "xiaoxiao-ielts-girlfriend-explainer.zh-CN.docx"
    doc.save(out)
    return out


def _build_game_plan_docx_legacy(town_diagram: Path, loop_diagram: Path) -> Path:
    doc_dir = GAME_ROOT / "documents"
    doc_dir.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_doc(doc, "小小雅思游戏化学习平台计划")
    add_title_block(
        doc,
        "未来重构计划",
        "小小雅思游戏化学习平台计划",
        "把现有 IELTS 学习功能重构成一个可探索、可成长、能长期吸引用户回来的学习小镇。",
    )
    add_callout(
        doc,
        "产品方向",
        "用户控制一个小人物，在不同建筑里完成听说读写、模拟考、复盘和 AI 导师任务。游戏感服务于学习目标，不让玩法盖过提分。"
    )

    doc.add_heading("1. 愿景", level=1)
    add_para(
        doc,
        "未来的小小雅思可以从一个“功能菜单式学习工具”，变成一个“IELTS 学习小镇”。用户不是被动点页面，而是带着角色在世界里选择今天要去哪里：听力馆、阅读图书馆、写作工作室、口语屋、模拟考中心、复盘塔或 AI 导师小屋。"
    )
    add_para(
        doc,
        "这个方向借鉴的是温暖像素小镇和沙盒探索的吸引力，但不使用任何现成游戏的官方素材或设定。核心是原创学习世界：每栋建筑都对应一个真实学习模块，每个任务都对应一个可衡量的 IELTS 练习行为。"
    )
    picture = doc.add_picture(str(town_diagram), width=Inches(6.5))
    set_picture_alt(picture, "游戏化 IELTS 学习小镇地图", "用户控制角色从广场走向不同建筑，每个建筑对应一个 IELTS 学习功能。")
    cap = doc.add_paragraph("图 1. 学习小镇概念图：建筑即功能入口。")
    cap.style = doc.styles["Caption"]

    doc.add_heading("2. 核心学习循环", level=1)
    picture = doc.add_picture(str(loop_diagram), width=Inches(6.5))
    set_picture_alt(picture, "游戏化学习循环图", "学习循环从进入建筑开始，依次完成练习、获得反馈、得到奖励、解锁下一步，然后回到新的任务。")
    cap = doc.add_paragraph("图 2. 游戏化学习循环：建筑、任务、反馈、奖励、解锁。")
    cap.style = doc.styles["Caption"]
    add_para(
        doc,
        "这个循环必须让用户每次上线都知道三件事：今天去哪里、做完能得到什么反馈、下一步会被引导到哪里。"
    )

    doc.add_heading("3. 建筑和现有功能的映射", level=1)
    add_table(doc, ["建筑", "现有功能", "第一版职责"], BUILDING_MAP, [1.2, 1.45, 4.85])

    doc.add_heading("4. MVP 路线", level=1)
    add_table(doc, ["阶段", "目标", "交付结果"], MVP_PHASES, [1.0, 2.0, 3.5])
    add_callout(
        doc,
        "推荐第一步",
        "先做 Phase 0 + Phase 1：让小人物能在小镇里走动，并把现有功能变成建筑入口。这样最少改核心逻辑，却能最快验证“游戏化入口是否更吸引人”。",
    )

    doc.add_heading("5. 从现有 App 迁移过去", level=1)
    add_bullets(
        doc,
        [
            "保留现有听说读写、模考、复盘、AI 评分和数据保存逻辑，先改变入口和体验包装。",
            "把现在的 route pages 看成建筑内部页面：用户从小镇进入建筑后仍使用原本的练习能力。",
            "把 dashboard 的今日任务改造成小镇任务板或 NPC 提醒。",
            "把 gamification 的 XP、徽章、连续学习变成角色成长、小镇升级或收藏系统。",
            "等玩法验证后，再重构底层模块边界，减少各 store 之间的耦合。",
        ],
    )

    doc.add_heading("6. 体验原则", level=1)
    add_table(
        doc,
        ["原则", "含义", "避免"],
        [
            ("学习优先", "每个玩法都必须对应真实学习动作。", "为了好玩而让用户刷无意义任务。"),
            ("反馈及时", "做完任务马上看到答案、rubric、弱点或下一步。", "奖励很热闹，但不知道自己哪里进步。"),
            ("低门槛", "新用户 1 分钟内知道怎么开始。", "一开始就给太多系统、建筑和剧情。"),
            ("可持续", "长期用有成长感，短期用也能完成今天任务。", "只靠新鲜感，几天后失去吸引力。"),
        ],
        [1.25, 3.0, 2.25],
    )

    doc.add_heading("7. 主要风险和取舍", level=1)
    add_table(
        doc,
        ["风险", "为什么重要", "建议处理"],
        [
            ("范围过大", "游戏、学习、AI、内容、数据都很容易膨胀。", "第一版只验证可走动小镇 + 建筑入口。"),
            ("玩法抢走学习目标", "用户可能只追奖励，不认真练习。", "奖励必须绑定真实练习质量和复盘。"),
            ("技术复杂度", "角色移动、地图、状态同步会增加工程负担。", "先用轻量 2D 引擎或简单 canvas 原型验证。"),
            ("内容版权", "不能直接搬运官方 IELTS 或游戏素材。", "继续使用原创/授权内容和原创视觉资产。"),
            ("AI 成本", "写作/口语评分会消耗模型调用。", "保留额度、冷却、日志和健康检查机制。"),
        ],
        [1.35, 2.75, 2.4],
    )

    doc.add_heading("8. 30 / 60 / 90 天计划", level=1)
    add_table(
        doc,
        ["时间", "目标", "验收标准"],
        [
            ("30 天", "完成可走动小镇原型和建筑入口设计。", "用户能控制角色进入 4 个建筑，并回到广场。"),
            ("60 天", "接入现有听说读写和模考入口。", "建筑内能完成真实练习，并回写进度。"),
            ("90 天", "加入任务板、AI 导师、基础奖励和复盘塔。", "用户能完成一整天学习循环，并看到下一步建议。"),
        ],
        [1.0, 2.7, 2.8],
    )

    doc.add_heading("9. 待决策问题", level=1)
    add_bullets(
        doc,
        [
            "视觉方向：像素小镇、横版沙盒、学院地图，还是更现代的 2D 学习世界？",
            "第一版技术路线：Phaser、PixiJS、Canvas，还是先用 Vue + CSS/Canvas 做轻量原型？",
            "奖励系统：角色等级、小镇装修、剧情进度、收藏品，还是学习徽章？",
            "是否需要多人或排行榜：第一版建议不做，先验证单人学习循环。",
        ],
    )
    apply_all_fonts(doc)
    out = doc_dir / "xiaoxiao-ielts-game-platform-plan.zh-CN.docx"
    doc.save(out)
    return out


def build_game_plan_docx(town_diagram: Path, loop_diagram: Path) -> Path:
    doc_dir = GAME_ROOT / "documents"
    doc_dir.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_doc(doc, "小小雅思游戏化学习平台计划")
    add_title_block(
        doc,
        "未来重构计划 | 参考整合设计报告增强版",
        "小小雅思游戏化学习平台计划",
        "把现有 IELTS 学习内核包上一层可走动、可探索、可成长的学习小镇，而不是把产品推倒重做成独立大游戏。",
    )
    add_callout(
        doc,
        "核心结论",
        "最优路径是“学习小镇壳层 + 现有学习能力复用”：先用游戏世界解决动机、导航和回访问题，再逐步整理任务、奖励、数据同步和跨平台体验。",
    )

    doc.add_heading("1. 参考报告后的关键决策", level=1)
    add_para(
        doc,
        "这版计划根据《小小雅思游戏化平台整合设计报告》补充了更多产品、技术、迁移和风险细节。材料保持高层计划口径，不进入代码改造；真正开工前仍需要单独做技术重构 PRD 和工程拆分。",
    )
    add_table(doc, ["决策点", "建议结论"], REPORT_DECISIONS, [1.45, 5.05])

    doc.add_heading("2. 产品边界：不是大 RPG，而是学习小镇壳层", level=1)
    add_para(
        doc,
        "未来的小小雅思可以像一个温暖的像素小镇或留学前哨站：用户控制小人物在地图里移动，进入不同建筑完成真实学习任务。它可以借鉴探索感、成长感和收集感，但不做战斗、抽卡、体力、失败复活券，也不使用任何现成游戏 IP 或 IELTS 官方素材。",
    )
    add_bullets(
        doc,
        [
            "第一版重点是“我今天去哪学、做完得到什么反馈、下一步去哪”，不是完整剧情大世界。",
            "建筑只是入口和情境包装；听说读写、模考、复盘、AI 反馈仍然对应真实 IELTS 学习行为。",
            "奖励只能增强坚持和复盘，不能卖分数捷径，也不能鼓励用户刷无意义动作。",
            "世界观建议偏“港口学院镇 / 留学前哨站 / 英语学习村”，降低战斗感，强化旅行、考试、训练和成长。",
        ],
    )

    doc.add_heading("3. 世界地图与第一眼体验", level=1)
    picture = doc.add_picture(str(town_diagram), width=Inches(6.5))
    set_picture_alt(picture, "游戏化 IELTS 学习小镇地图", "地图展示中央广场、听力馆、阅读图书馆、写作工作室、口语屋、模拟考中心和复盘塔，说明建筑对应学习模块。")
    cap = doc.add_paragraph("图 1. 学习小镇概念图：建筑即功能入口，广场负责今日任务与下一步推荐。")
    cap.style = doc.styles["Caption"]
    add_para(
        doc,
        "用户进入后应该先看到中央广场、今日任务板、少量可进入建筑和一个明确的新手引导。第一分钟不解释复杂系统，只让用户完成一个小动作：进入建筑，做一题或完成一次短练习，拿到反馈，再回到广场。",
    )

    doc.add_heading("4. 核心学习循环", level=1)
    picture = doc.add_picture(str(loop_diagram), width=Inches(6.5))
    set_picture_alt(picture, "游戏化学习循环图", "学习循环从进入建筑开始，完成练习、获得反馈、得到奖励、解锁下一步，再回到复盘和新的任务。")
    cap = doc.add_paragraph("图 2. 游戏化学习循环：玩起来，但每一步都服务 IELTS 提分。")
    cap.style = doc.styles["Caption"]
    add_para(
        doc,
        "这个循环是产品的核心，不是装饰。每个任务必须能回答三个问题：用户今天为什么做它；完成后系统如何判断结果；反馈如何转成下一次任务。"
    )
    add_bullets(
        doc,
        [
            "进入建筑：从任务板、NPC 或地图标记进入听说读写、模考或复盘。",
            "完成练习：使用现有内容、计时、提交、录音、写作和模考能力。",
            "获得反馈：客观题给答案和错因；写作口语给 rubric、限制项和修改建议。",
            "得到奖励：XP、徽章、材料、建筑升级或装饰，只绑定真实学习结果。",
            "解锁下一步：推荐复盘、下一题型、更高难度、模拟考或导师任务。",
        ],
    )

    doc.add_heading("5. 建筑、NPC 与现有路由映射", level=1)
    add_para(
        doc,
        "第一版不需要删除现有页面。做法是给每个现有 route 外面套一个“建筑入口”和“角色交互”语境，让用户从地图进入，再使用现有学习页面完成任务。",
    )
    add_table(doc, ["现有 route", "建筑/地点", "NPC", "保留原逻辑", "新增游戏包装"], DETAILED_BUILDING_MAP, [1.05, 1.35, 1.2, 1.75, 2.15])

    doc.add_heading("6. 成长系统：把坚持、掌握和复盘分开表达", level=1)
    add_para(
        doc,
        "成长系统不能只用一个等级代表所有事情。报告建议把投入、能力、连续学习、复盘、AI 导师关系和模考阶梯拆开：这样用户既能看到自己坚持了，也能看到真实能力在哪里提升。",
    )
    add_table(doc, ["进度系统", "复用数据基础", "玩家可见表达", "设计原则"], PROGRESSION_SYSTEMS, [1.05, 2.15, 1.75, 1.55])

    doc.add_heading("7. 自适应任务与每日路线", level=1)
    add_para(
        doc,
        "每日任务不应该随机派发，而应该由目标分数、考试日期、最近错误、AI 反馈和连续学习状态共同决定。任务板可以分为“必做一件、补弱一件、复盘一件、可选挑战一件”。",
    )
    add_table(
        doc,
        ["任务类型", "来源", "示例", "成功标准"],
        [
            ("必做任务", "学习计划与考试倒计时", "今天完成 Reading Passage 1 计时训练", "提交答案并获得错因"),
            ("补弱任务", "错误日志与能力估计", "修复 True/False/Not Given 高频错题", "同类题正确率提升或完成复盘"),
            ("表达任务", "写作/口语 AI feedback", "改写一个 Task 2 body paragraph", "rubric 弱项被重新评估"),
            ("复盘任务", "flashcards 与 error_logs", "复盘昨天错题和词汇卡", "完成间隔复习并记录掌握度"),
            ("挑战任务", "模考阶梯或活动", "周末完成半套模拟考", "生成阶段报告和下一步建议"),
        ],
        [1.05, 1.55, 2.45, 1.45],
    )

    doc.add_heading("8. 推荐技术栈与目标架构", level=1)
    add_para(
        doc,
        "推荐主栈是 Vue 3 + Phaser 3 + Pinia + 现有 Supabase。Phaser 负责地图、碰撞、NPC、建筑入口和 HUD；Vue 继续负责学习页面、表单、AI 反馈和数据展示；Supabase 继续负责登录、数据库、权限、RPC 和 Edge Functions。",
    )
    add_table(doc, ["平台", "推荐栈", "说明"], PLATFORM_STACK, [1.1, 2.45, 2.95])
    add_callout(
        doc,
        "为什么不是 Unity 或先重写成 React Native",
        "Unity 对当前 MVP 来说工程和商业成本过高；React Native 更像重写 app。现有代码是 Vue 体系，Phaser + Capacitor 能最大化复用，并让前端团队继续在熟悉边界里工作。",
    )

    doc.add_heading("9. Game Shell 目录与四个 Bridge", level=1)
    add_para(
        doc,
        "工程上可以在现有 web app 里新增 game shell，而不是把学习功能搬走。关键是把游戏层和学习层通过 bridge 连接，避免 NPC、任务和奖励直接到处调用业务细节。",
    )
    add_table(doc, ["模块", "建议内容", "职责"], GAME_SHELL_MODULES, [1.05, 2.65, 2.8])
    add_bullets(
        doc,
        [
            "routerBridge：把 buildingId 映射到现有 route，比如 writing-studio -> /writing。",
            "progressBridge：把 Supabase/RPC 学习结果映射成建筑进度、任务完成和奖励资格。",
            "aiBridge：把 AI 评分状态转成导师来信、编辑建议、口语考官反馈或任务提示。",
            "authBridge：处理登录、游客试玩、账号绑定、跨设备恢复和同步状态。",
        ],
    )

    doc.add_heading("10. 数据、账号与同步", level=1)
    add_para(
        doc,
        "不建议先迁移旧表。现有 learning truth 继续放在原来的学习数据表里；游戏层只新增世界元数据表。这样既能保护现有学习记录，也能降低重构风险。",
    )
    add_table(doc, ["新增世界表", "用途"], WORLD_DATA_TABLES, [1.85, 4.65])
    add_bullets(
        doc,
        [
            "账号：保留邮箱/OTP 登录，同时增加游客试玩；用户玩出价值后再绑定账号。",
            "同步：采用“轻离线、重同步”。缓存地图、HUD、近期任务和录音上传队列，关键结果仍回写 Supabase。",
            "幂等：奖励、任务完成和世界状态更新都要带 event_id，弱网重试不能重复领奖。",
            "权限：新增表同样使用 RLS，用户只能读写自己的世界档案和奖励状态。",
        ],
    )

    doc.add_heading("11. AI 导师与反馈表达", level=1)
    add_para(
        doc,
        "AI provider 路由不需要为游戏化而改变。写作仍可保持 DeepSeek primary + Gemini fallback；口语继续使用 Gemini audio；客观题继续使用 objective scoring。游戏层只改变反馈呈现方式。",
    )
    add_table(
        doc,
        ["学习模块", "原反馈", "游戏化表达", "保留的严肃视图"],
        [
            ("写作", "IELTS rubric、分项分、限制项、建议", "编辑部退稿/录用、主编修改建议、镇报等级", "完整 rubric 和原文标注"),
            ("口语", "录音转写、流利度、词汇、语法、发音建议", "口语教练点评、旅人对话任务、信心条", "逐项反馈和录音记录"),
            ("听力/阅读", "答案、错因、题型表现", "广播修复、馆藏修复、回声碎片", "题目解析和正确率"),
            ("复盘", "错题、flashcards、弱点趋势", "复盘塔层数、档案守护者任务", "错题列表和复习计划"),
        ],
        [1.1, 1.9, 2.05, 1.45],
    )

    doc.add_heading("12. 商业化边界", level=1)
    add_para(
        doc,
        "商业化必须保护学习信任。不要让用户觉得“花钱买捷径”。更适合的方向是 AI 额度、模考包、考试冲刺 season、装饰性内容和机构版。"
    )
    add_table(doc, ["层级", "内容"], BUSINESS_MODEL, [1.25, 5.25])

    doc.add_heading("13. 路线图、预算与 MVP 范围", level=1)
    add_para(
        doc,
        "报告建议 MVP 用 22-28 周完成 web + Android/iOS 的可上线版本。这里的预算是讨论口径，真正执行前需要按团队、资产质量、AI 成本和外包方式重新估算。",
    )
    add_table(doc, ["阶段", "时间/人月", "交付重点", "预算区间"], ROADMAP_BUDGET, [1.25, 1.2, 3.05, 1.0])

    doc.add_heading("14. 美术、音频与 UI 资产范围", level=1)
    add_para(
        doc,
        "视觉资产要原创，不使用 Stardew Valley、Terraria 或 IELTS 官方素材。第一版资产宁可少，但每个建筑和 NPC 的学习职责要清楚。",
    )
    add_table(doc, ["资产类别", "MVP 需求"], ASSET_SCOPE, [1.35, 5.15])

    doc.add_heading("15. 风险控制", level=1)
    add_table(doc, ["风险", "为什么会发生", "缓解策略"], RISK_REGISTER, [1.15, 2.45, 2.9])

    doc.add_heading("16. 测试与验证指标", level=1)
    add_para(
        doc,
        "工程验证要覆盖从小镇到学习模块再回到奖励的完整链路：enter town -> accept task -> enter building -> complete practice -> exit building -> receive reward。"
    )
    add_table(doc, ["指标", "验收口径"], VALIDATION_METRICS, [1.45, 5.05])
    add_bullets(
        doc,
        [
            "继续保留 typecheck、Vitest、Vue Test Utils、Playwright、build 和 e2e 验证。",
            "专项 QA 覆盖低端 Android、iPhone、弱网、锁屏恢复、录音中断、横竖屏切换。",
            "PostHog 用于行为漏斗和 A/B：自由移动 vs 箭头引导、任务板 vs NPC 推荐、简单奖励 vs 更热闹奖励。",
        ],
    )

    doc.add_heading("17. 下一步待决策问题", level=1)
    add_bullets(
        doc,
        [
            "世界观名称：港口学院镇、留学前哨站、英语学习村，哪一个最适合产品气质？",
            "首版地图密度：只做中央广场 + 4 个建筑，还是一次做 8 个建筑但降低内饰细节？",
            "游客试玩：允许匿名完成多少任务后要求绑定账号？",
            "奖励节奏：第一天给建筑升级，还是只给徽章和下一步任务？",
            "AI 导师形象：更像老师、编辑、考官，还是一个贯穿全镇的学习顾问？",
            "MVP 成本档位：低、中、高预算分别对应多少原创美术、音效和动画质量？",
        ],
    )

    apply_all_fonts(doc)
    out = doc_dir / "xiaoxiao-ielts-game-platform-plan.zh-CN.docx"
    doc.save(out)
    return out


GIRLFRIEND_DECK = [
    {"kind": "cover", "theme": "dark", "section": "项目故事", "title": "小小雅思是怎么做出来的", "subtitle": "非技术版：把现在的学习 App 讲成一个容易理解的学习小店。", "stats": [("现在", "6+", "核心学习模块"), ("背后", "4层", "界面、状态、云端、AI"), ("目标", "提分", "练习后知道下一步"), ("未来", "小镇", "把菜单变成可探索世界")]},
    {"kind": "columns", "theme": "light", "section": "为什么做", "title": "它想解决的不是只有题目，而是每天怎么坚持。", "subtitle": "IELTS 学习需要练习、反馈、复盘和一点动力。", "columns": [("用户痛点", ["不知道今天练什么", "练完不知道错在哪里", "很难长期坚持", "模考和复盘割裂"]), ("现在的做法", ["每日任务", "听说读写练习", "AI 写作/口语反馈", "错题和卡片复习"]), ("更好的方向", ["用小镇降低理解成本", "用任务引导下一步", "用反馈驱动进步", "用成长感提高回访"])]},
    {"kind": "columns", "theme": "dark", "section": "用户看到", "title": "用户看到的是一组学习入口，不是一堆代码。", "subtitle": "这些入口已经覆盖 IELTS 学习的主要动作。", "columns": [("首页", ["今日任务", "预测分数", "连续学习", "下一步建议"]), ("练习", ["听力", "阅读", "写作", "口语", "完整模考"]), ("复盘", ["错题记录", "单词卡片", "教练总结", "奖励和修复"])]},
    {"kind": "system", "theme": "light", "section": "背后四层", "title": "背后可以想成：店面、记事本、档案室、批改老师。", "subtitle": "每一层都有很具体的职责。", "nodes": [("前端", "用户看到的店面"), ("状态", "柜台记事本"), ("服务", "连接各部门"), ("云端", "档案室"), ("AI", "批改老师"), ("反馈", "下一步建议")]},
    {"kind": "flow", "theme": "dark", "section": "写作反馈", "title": "一篇作文会经过登录、云端、AI、校准和保存。", "subtitle": "用户只看到提交和反馈，复杂流程在背后完成。", "steps": [("开始写", "选择题目并写草稿"), ("提交", "前端检查登录状态"), ("云端检查", "确认权限和 AI 额度"), ("AI 批改", "返回 rubric 和原因"), ("保存记录", "写入 attempts 和日志"), ("下一步", "显示修改建议")]},
    {"kind": "flow", "theme": "light", "section": "模考", "title": "完整模考把听读写说串成一条顺序路线。", "subtitle": "mockExam 负责协调四个模块，让用户可以完成一套考试。", "steps": [("听力", "四个 section"), ("阅读", "三篇 passage"), ("写作", "Task 1 + Task 2"), ("口语", "Part 1 / 2 / 3"), ("保存快照", "中断后可恢复"), ("提交结果", "记录分数和弱点")]},
    {"kind": "stats", "theme": "dark", "section": "已经有的基础", "title": "这已经是一个产品雏形，不只是页面 Demo。", "subtitle": "当前 repo 包含学习内容、登录、云同步、AI 函数、数据库和测试。", "stats": [("学习面", "6+", "首页、计划、听读写说、模考、复盘"), ("AI 面", "4", "写作、口语、客观题、健康检查函数"), ("数据面", "11", "核心用户数据表"), ("迁移面", "21", "Supabase SQL migrations"), ("音频", "48", "听力 MP3 资产"), ("测试", "45", "unit/component/e2e 测试文件")]},
    {"kind": "columns", "theme": "light", "section": "为什么重构", "title": "功能继续增加后，普通菜单会越来越难吸引人。", "subtitle": "重构重点是体验，不只是换颜色。", "columns": [("现在的问题", ["入口多", "学习动作分散", "动力主要靠自觉", "功能像工具箱"]), ("重构机会", ["把页面变建筑", "把任务变路线", "把反馈变成长", "把复盘变回访理由"]), ("保留的东西", ["听说读写核心逻辑", "AI 评分", "云端记录", "模考和复盘"])]},
    {"kind": "system", "theme": "dark", "section": "未来画面", "title": "未来可以是一座 IELTS 学习小镇。", "subtitle": "用户控制小人物，走进不同建筑完成学习任务。", "nodes": [("广场", "今日任务"), ("听力馆", "音频练习"), ("图书馆", "阅读 passage"), ("工作室", "写作批改"), ("口语屋", "录音反馈"), ("模考中心", "完整考试")]},
    {"kind": "flow", "theme": "light", "section": "下一步讨论", "title": "先一起决定世界观，再决定第一版怎么做。", "subtitle": "这份材料是为了让非技术伙伴也能参与产品方向。", "steps": [("视觉方向", "小镇、沙盒或学院"), ("第一版范围", "只做可走动入口"), ("奖励方式", "等级、装饰或徽章"), ("学习节奏", "每日任务和长期目标"), ("AI 角色", "导师还是考官"), ("MVP 验证", "用户是否更愿意回来")]},
]

GAME_DECK_LEGACY = [
    {"kind": "cover", "theme": "dark", "section": "产品计划", "title": "小小雅思游戏化学习平台", "subtitle": "把现有 IELTS 功能重构成一个可探索、可成长、能长期吸引用户的学习小镇。", "stats": [("世界", "小镇", "建筑就是功能入口"), ("角色", "可控", "用户走到哪里就学什么"), ("循环", "任务", "练习、反馈、奖励、解锁"), ("MVP", "先轻", "先验证体验再重构底层")]},
    {"kind": "columns", "theme": "light", "section": "愿景", "title": "从功能菜单，变成用户愿意回来的学习世界。", "subtitle": "游戏感不是装饰，而是帮助用户理解和坚持学习路线。", "columns": [("产品体验", ["控制小人物", "探索不同建筑", "完成真实 IELTS 任务", "看到成长反馈"]), ("学习目标", ["提分", "持续练习", "知道弱点", "减少迷茫"]), ("设计边界", ["不使用官方游戏素材", "不让玩法盖过学习", "第一版避免范围膨胀"])]},
    {"kind": "system", "theme": "dark", "section": "世界地图", "title": "小镇地图把现在的页面变成可理解的地点。", "subtitle": "建筑承担功能，广场承担今日路线和回访入口。", "nodes": [("广场", "今日任务"), ("计划小屋", "路线规划"), ("听力馆", "音频任务"), ("图书馆", "阅读任务"), ("工作室", "写作反馈"), ("模考中心", "完整考试")]},
    {"kind": "columns", "theme": "light", "section": "建筑映射", "title": "现有功能不丢，先被包装成建筑。", "subtitle": "第一版用建筑入口降低学习系统的理解成本。", "columns": [("基础建筑", ["广场 -> Dashboard", "计划小屋 -> Plan", "内容书架 -> Library", "复盘塔 -> Review"]), ("技能建筑", ["听力馆 -> Listening", "阅读图书馆 -> Reading", "写作工作室 -> Writing", "口语屋 -> Speaking"]), ("考试建筑", ["模拟考中心 -> Mock tests", "AI 导师小屋 -> Coach", "卡片摊位 -> Flashcards", "设置屋 -> Settings"])]},
    {"kind": "flow", "theme": "dark", "section": "核心循环", "title": "核心循环必须服务学习：进入、练习、反馈、奖励、解锁。", "subtitle": "每一步都对应当前 app 已经有或可以直接迁移的能力。", "steps": [("进入建筑", "选择听读写说或模考"), ("完成任务", "做真实 IELTS 练习"), ("获得反馈", "答案或 AI rubric"), ("记录进度", "云端和本地状态"), ("得到奖励", "XP、徽章、小镇升级"), ("解锁下一步", "新任务或复盘路线")]},
    {"kind": "flow", "theme": "light", "section": "考试中心", "title": "模拟考中心负责严肃考试感，而不是随意小游戏。", "subtitle": "它保留 L -> R -> W -> S 的考试顺序和中断恢复。", "steps": [("入场", "选择整套模考"), ("听力", "四个 section"), ("阅读", "三篇 passage"), ("写作", "两篇作文"), ("口语", "三部分录音"), ("结果", "分数、弱点、复盘任务")]},
    {"kind": "columns", "theme": "dark", "section": "AI 导师", "title": "AI 可以成为小镇里的导师，而不是冷冰冰的按钮。", "subtitle": "写作和口语评分仍在云端安全执行，前端只改变呈现方式。", "columns": [("写作导师", ["解释 rubric", "指出限制项", "给下一版修改建议", "比较前后草稿"]), ("口语教练", ["转写录音", "看流利度和发音", "提醒录音过短", "给下一轮练习"]), ("学习顾问", ["汇总错题", "建议明天任务", "解释弱点趋势", "避免无意义刷题"])]},
    {"kind": "columns", "theme": "light", "section": "成长系统", "title": "奖励系统要让人回访，但不能抢走学习目标。", "subtitle": "奖励只绑定真实学习动作和复盘质量。", "columns": [("短期反馈", ["完成任务得 XP", "当天任务板清空", "徽章弹出", "错题进入复盘"]), ("中期成长", ["建筑升级", "角色称号", "连续学习修复", "技能路线变清楚"]), ("长期留存", ["季节/剧情", "收藏物", "成就册", "可选社交或排行榜"])]},
    {"kind": "flow", "theme": "dark", "section": "迁移策略", "title": "先换入口，再重构底层，避免一次性推倒重来。", "subtitle": "现有 app 的核心学习逻辑可以先作为建筑内部能力继续使用。", "steps": [("盘点现有模块", "确认听读写说和模考边界"), ("做小镇壳", "角色移动和建筑入口"), ("接入页面", "建筑进入现有功能"), ("加任务板", "Dashboard 游戏化"), ("接奖励", "XP、徽章和成长"), ("再重构", "按模块边界整理 store/service")]},
    {"kind": "flow", "theme": "light", "section": "MVP", "title": "MVP 分四步，先验证体验吸引力。", "subtitle": "第一版不要同时做完整游戏、完整剧情和完整重构。", "steps": [("Phase 0", "可走动小镇原型"), ("Phase 1", "现有功能变建筑"), ("Phase 2", "任务、奖励、AI 导师"), ("Phase 3", "长期成长系统"), ("验收", "用户能完成一天循环"), ("暂停项", "多人、排行、复杂剧情")]},
    {"kind": "columns", "theme": "dark", "section": "风险", "title": "最大风险不是技术能不能做，而是范围会不会失控。", "subtitle": "每个系统都要回到 IELTS 学习成效。", "columns": [("产品风险", ["玩法盖过学习", "新用户入口太复杂", "奖励没有学习意义", "世界观不统一"]), ("工程风险", ["游戏引擎选择", "状态同步增加复杂度", "现有 store 耦合", "AI 成本和额度"]), ("内容风险", ["IELTS 版权边界", "视觉资产原创性", "题库质量", "反馈可信度"])]},
    {"kind": "flow", "theme": "light", "section": "90 天", "title": "30 / 60 / 90 天目标可以让重构变成可验证项目。", "subtitle": "每个阶段都有一个可以试用的结果。", "steps": [("30 天", "角色能走动和进建筑"), ("验收", "4 个建筑可进入返回"), ("60 天", "接入现有练习模块"), ("验收", "进度能保存"), ("90 天", "任务板、导师、奖励"), ("验收", "完成一整天学习循环")]},
]


GAME_DECK = [
    {
        "kind": "cover",
        "theme": "dark",
        "section": "产品计划",
        "title": "小小雅思游戏化学习平台",
        "subtitle": "参考整合设计报告增强版：学习小镇壳层 + 现有学习能力复用 + 分阶段跨平台上线。",
        "stats": [
            ("产品形态", "小镇壳层", "不是先做大而全 RPG"),
            ("主栈", "Vue + Phaser", "复用现有 web 能力"),
            ("移动端", "Capacitor", "同一套 bundle 上 Android/iOS"),
            ("MVP", "22-28 周", "先验证学习循环和留存"),
        ],
    },
    {
        "kind": "columns",
        "theme": "light",
        "section": "关键结论",
        "title": "最优路径是包一层可探索世界，不是推倒重做。",
        "subtitle": "游戏化解决动机、导航和回访；学习内核继续承载提分。",
        "columns": [
            ("保留", ["听说读写练习", "模考与复盘", "AI rubric 反馈", "Supabase 登录与数据"]),
            ("新增", ["可走动地图", "建筑入口", "NPC 与任务板", "世界进度与奖励"]),
            ("暂缓", ["战斗系统", "多人社交", "复杂剧情", "Unity/native 重写"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "产品边界",
        "title": "世界观要温暖、学习感强，避免变成泛娱乐游戏。",
        "subtitle": "方向可以像港口学院镇、留学前哨站或英语学习村。",
        "columns": [
            ("世界目标", ["让用户知道今天去哪", "让练习有情境", "让反馈更容易接受", "让复盘有回访理由"]),
            ("不做什么", ["不做体力和抽卡", "不卖提分快捷方式", "不使用现成游戏素材", "不让奖励盖过学习"]),
            ("第一分钟", ["看到广场和任务板", "进入一个建筑", "完成一个小练习", "拿到下一步建议"]),
        ],
    },
    {
        "kind": "system",
        "theme": "light",
        "section": "世界地图",
        "title": "中央广场负责日常路线，建筑负责现有学习功能入口。",
        "subtitle": "地图不是装饰，而是把复杂学习系统变成可理解的地点。",
        "nodes": [
            ("中央广场", "任务板 / 邮差 / 镇长"),
            ("听力馆", "音频任务与复盘"),
            ("阅读图书馆", "passage 与限时挑战"),
            ("写作工作室", "投稿和 AI rubric"),
            ("口语屋", "录音与教练反馈"),
            ("模拟考中心", "L/R/W/S 完整考试"),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "建筑映射",
        "title": "每个 route 都能变成一个地点、一个 NPC 和一个任务语境。",
        "subtitle": "第一版先包装入口，减少对核心学习逻辑的扰动。",
        "columns": [
            ("基础入口", ["/login -> 小镇车站", "/ -> 中央广场", "/plan -> 计划小屋", "/library -> 档案馆"]),
            ("技能建筑", ["/listening -> 广播站", "/reading -> 图书馆", "/writing -> 编辑部", "/speaking -> 会客亭"]),
            ("成长建筑", ["/mock-tests -> 考试中心", "/review -> 复盘塔", "/flashcards -> 词汇花园", "/coach -> 导师小屋"]),
        ],
    },
    {
        "kind": "flow",
        "theme": "light",
        "section": "学习循环",
        "title": "学习循环要闭合：进入、练习、反馈、奖励、解锁、复盘。",
        "subtitle": "每一步都必须绑定真实 IELTS 行为，而不是只做热闹动画。",
        "steps": [
            ("进入建筑", "从任务板或 NPC 选择技能入口"),
            ("完成练习", "听读写说或整套模拟考"),
            ("获得反馈", "答案、错因、rubric 或导师建议"),
            ("记录进度", "本地状态和 Supabase 同步"),
            ("得到奖励", "XP、徽章、材料或建筑升级"),
            ("解锁下一步", "复盘、新难度或下个任务"),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "成长系统",
        "title": "不要用一个等级解释所有成长；把投入、能力和复盘分开。",
        "subtitle": "这样用户能同时看到“我坚持了”和“我哪里真的变强了”。",
        "columns": [
            ("投入", ["角色等级", "连续学习", "称号和头像边框", "只代表学习投入"]),
            ("能力", ["技能熟练度", "建筑升级", "区域/难度解锁", "基于正确率和 rubric"]),
            ("质量", ["复盘深度", "AI 导师关系", "模考阶梯", "奖励绑定真实结果"]),
        ],
    },
    {
        "kind": "flow",
        "theme": "light",
        "section": "自适应任务",
        "title": "每日任务应该来自目标、错误、AI 反馈和考试倒计时。",
        "subtitle": "任务板不是随机清单，而是学习计划的可玩表达。",
        "steps": [
            ("必做任务", "来自计划和考试日期"),
            ("补弱任务", "来自 error_logs 和题型表现"),
            ("表达任务", "来自写作/口语 AI feedback"),
            ("复盘任务", "来自 flashcards 和错题"),
            ("挑战任务", "来自模考阶梯和阶段目标"),
            ("下一步推荐", "解释为什么推荐它"),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "AI 导师",
        "title": "AI 不换底层路由，只换成更有人味的反馈表达。",
        "subtitle": "严肃 rubric 仍可查看；游戏层负责把反馈变成任务和对话。",
        "columns": [
            ("写作", ["编辑部投稿", "主编修改建议", "镇报评级", "保留完整 rubric"]),
            ("口语", ["旅人对话", "教练点评", "信心条", "保留录音和转写"]),
            ("复盘", ["导师来信", "弱点总结", "下一步任务", "保留原始记录"]),
        ],
    },
    {
        "kind": "system",
        "theme": "light",
        "section": "目标架构",
        "title": "Phaser 负责小镇，Vue 负责学习，Supabase 负责真数据。",
        "subtitle": "三层边界清楚，才能避免游戏逻辑污染学习业务。",
        "nodes": [
            ("Vue App", "现有 route pages / forms"),
            ("Phaser Shell", "地图 / NPC / portal / HUD"),
            ("Pinia", "auth / skills / gameWorld"),
            ("Bridge", "router / progress / ai / auth"),
            ("Supabase", "Auth / tables / RPC / Edge"),
            ("PostHog", "漏斗 / 留存 / A/B"),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "Game Shell",
        "title": "新增 game 目录，但通过 bridge 连接现有学习模块。",
        "subtitle": "目标是隔离世界状态、任务奖励和路由跳转。",
        "columns": [
            ("scenes/entities", ["TownScene", "PlazaScene", "npc / portal", "questMarker"]),
            ("stores/services", ["gameWorld", "quests", "rewardService", "telemetryService"]),
            ("bridges", ["routerBridge", "progressBridge", "aiBridge", "authBridge"]),
        ],
    },
    {
        "kind": "flow",
        "theme": "light",
        "section": "数据同步",
        "title": "旧学习表继续做真值，新游戏表只存世界状态。",
        "subtitle": "先保护现有学习记录，再新增可恢复、可幂等的游戏进度。",
        "steps": [
            ("学习真值", "study_sessions / attempts / results"),
            ("世界档案", "world_profiles / spawn"),
            ("建筑解锁", "building_unlocks"),
            ("任务实例", "quest_instances + event_id"),
            ("奖励库存", "inventory / cosmetics"),
            ("同步恢复", "RLS + 幂等 RPC"),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "账号体验",
        "title": "先让用户试玩，再把价值沉淀到账户和跨设备恢复。",
        "subtitle": "保留邮箱/OTP 登录，同时增加游客到绑定账号的路径。",
        "columns": [
            ("游客试玩", ["匿名进入小镇", "完成少量任务", "看到反馈价值", "提示绑定账号"]),
            ("绑定账号", ["邮箱/OTP", "magic link", "社交 identity", "迁移游客进度"]),
            ("轻离线", ["缓存地图和 HUD", "近期任务状态", "录音上传队列", "关键结果回写云端"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "light",
        "section": "商业化",
        "title": "商业化要卖服务和表达，不卖学习捷径。",
        "subtitle": "这是教育产品长期信任的底线。",
        "columns": [
            ("免费层", ["小镇探索", "基础学习", "有限 AI", "部分模拟考"]),
            ("订阅层", ["更高 AI 配额", "进阶导师", "冲刺 season", "深度分析"]),
            ("可选收入", ["模考包", "装饰皮肤", "机构版", "不卖分数捷径"]),
        ],
    },
    {
        "kind": "flow",
        "theme": "dark",
        "section": "路线图",
        "title": "MVP 约 22-28 周，先交付能上线的 web + mobile 学习小镇。",
        "subtitle": "预算需要按团队和资产质量重估；报告给出讨论区间。",
        "steps": [
            ("Phase 0", "4-6 周：可走动原型"),
            ("Phase 1", "8-10 周：现有功能换壳"),
            ("Phase 2", "10-12 周：成长与跨平台"),
            ("MVP 合计", "22-28 周：web + Android/iOS"),
            ("Phase 3", "12-16 周：长期留存"),
            ("暂缓项", "多人、复杂剧情、重型 native"),
        ],
    },
    {
        "kind": "columns",
        "theme": "light",
        "section": "资产范围",
        "title": "MVP 资产要少而清楚：每个建筑和 NPC 都服务学习职责。",
        "subtitle": "全部原创或授权；不借用现成游戏和官方考试素材。",
        "columns": [
            ("地图角色", ["1 张主镇地图", "少量室内", "4 向主角", "Tiled + Aseprite"]),
            ("NPC/建筑", ["10-15 个 NPC", "关键建筑内饰", "职责明确", "头像和名字牌"]),
            ("UI/音频", ["任务板", "对话框", "奖励弹窗", "6-10 loops / 20-30 SFX"]),
        ],
    },
    {
        "kind": "columns",
        "theme": "dark",
        "section": "风险",
        "title": "最大风险是范围失控，其次是奖励和学习目标脱节。",
        "subtitle": "每个风险都要有可执行的约束。",
        "columns": [
            ("产品风险", ["范围膨胀", "玩法盖过学习", "新手入口太复杂", "世界观不统一"]),
            ("工程风险", ["移动端性能", "录音稳定性", "奖励重复", "现有 store 耦合"]),
            ("成本风险", ["AI 请求增加", "美术资产膨胀", "版权混用", "团队技能断层"]),
        ],
    },
    {
        "kind": "flow",
        "theme": "light",
        "section": "验收指标",
        "title": "真正的验收不是“地图能走”，而是学习循环能带来回访。",
        "subtitle": "先用小指标证明游戏化不是装饰。",
        "steps": [
            ("90 秒内", "进入第一个建筑"),
            ("首日", "完成一个带反馈任务"),
            ("Day 2", "知道回来做什么"),
            ("Day 7", "完成复盘塔或模考任务"),
            ("质量", "奖励可回溯到真实学习"),
            ("设备", "弱网/录音/锁屏专项通过"),
        ],
    },
]


def configure_ppt_base(out_root: Path, task_slug: str, deck: list[dict], footer: str) -> tuple[Path, Path, Path]:
    pres_dir = out_root / "presentations" / task_slug
    base.OUT_ROOT = out_root
    base.PRES_DIR = pres_dir
    base.SLIDES_DIR = pres_dir / "slides"
    base.ASSET_DIR = out_root / "assets"
    base.QA_DIR = pres_dir / "qa"
    base.PLAN_DIR = pres_dir / "plan"
    base.PPT_DECK = deck
    base.PPT_FOOTER = footer
    base.PPT_TITLE_FACE = "Microsoft YaHei"
    base.PPT_BODY_FACE = "Microsoft YaHei"
    base.PPT_MONO_FACE = "Consolas"
    base.PPT_ARROW_TEXT = "->"
    base.COLORS = PPT_COLORS.copy()
    base.build_ppt_modules()
    (pres_dir / "package.json").write_text('{"type":"module"}\n', encoding="utf-8")
    return pres_dir, base.SLIDES_DIR, base.QA_DIR


def write_ppt_planning_files(pres_dir: Path, profile: str, thesis: str, slide_count: int) -> None:
    plan_dir = pres_dir / "plan"
    qa_dir = pres_dir / "qa"
    plan_dir.mkdir(parents=True, exist_ok=True)
    qa_dir.mkdir(parents=True, exist_ok=True)
    (plan_dir / "profile-plan.md").write_text(
        textwrap.dedent(
            f"""\
            # Profile Plan

            Task mode: create.
            Primary profile: {profile}.
            Audience: Chinese-first non-technical partner / product planning discussion.
            Asset policy: no official Stardew Valley, Terraria, IELTS, or pseudo-brand assets; use original abstract diagrams and editable shapes only.
            QA gates: slide count {slide_count}, artifact-tool PPTX export, preview PNGs, contact sheet, and layout scan.
            """
        ),
        encoding="utf-8",
    )
    (plan_dir / "claim-spine.md").write_text(
        textwrap.dedent(
            f"""\
            # Claim Spine

            Thesis: {thesis}

            Each slide has one claim and one proof object: feature map, four-layer metaphor, AI/scoring flow, town map, MVP roadmap, or risk matrix.
            """
        ),
        encoding="utf-8",
    )
    (plan_dir / "design-system.md").write_text(
        textwrap.dedent(
            """\
            # Design System

            Visual direction: cozy learning-town editorial, not an official game clone.
            Palette: forest green, warm paper, sky blue, harvest accent, coral callouts.
            Typography: Microsoft YaHei for Chinese copy; concise claim titles and sparse body text.
            Layout: alternating dark and light slides; no official logos or mascots; diagrams built from editable artifact-tool text and shapes.
            """
        ),
        encoding="utf-8",
    )
    (qa_dir / "comeback-scorecard.txt").write_text(
        textwrap.dedent(
            """\
            Final target:
            - story: clear partner-friendly arc
            - specificity: all slides name Xiaoxiao IELTS functions
            - rhythm: cover, columns, system, flow, stats, roadmap
            - profile gates: product-platform with consumer/game visual language
            - caveat: original abstract shapes are used instead of official game imagery
            """
        ),
        encoding="utf-8",
    )


def build_ppt_modules() -> dict[str, str]:
    gf_pres, gf_slides, gf_qa = configure_ppt_base(
        GIRLFRIEND_ROOT,
        "xiaoxiao-ielts-girlfriend-explainer",
        GIRLFRIEND_DECK,
        "给你看的小小雅思项目故事",
    )
    write_ppt_planning_files(
        gf_pres,
        "product-platform + consumer-retail secondary",
        "小小雅思已经是一个有学习、数据和 AI 反馈的产品雏形，适合用故事化方式解释给非技术读者。",
        len(GIRLFRIEND_DECK),
    )
    game_pres, game_slides, game_qa = configure_ppt_base(
        GAME_ROOT,
        "xiaoxiao-ielts-game-platform-plan",
        GAME_DECK,
        "小小雅思游戏化学习平台计划",
    )
    write_ppt_planning_files(
        game_pres,
        "product-platform + consumer-retail secondary",
        "未来平台应先把现有 IELTS 功能包装成学习小镇，再逐步加入任务、反馈、奖励和长期成长系统。",
        len(GAME_DECK),
    )
    return {
        "girlfriend_presentation_workspace": str(gf_pres),
        "girlfriend_slides_dir": str(gf_slides),
        "girlfriend_qa_dir": str(gf_qa),
        "game_presentation_workspace": str(game_pres),
        "game_slides_dir": str(game_slides),
        "game_qa_dir": str(game_qa),
    }


def main() -> None:
    gf_assets = GIRLFRIEND_ROOT / "assets"
    game_assets = GAME_ROOT / "assets"
    story_diagram = gf_assets / "current-app-story.zh-CN.png"
    gf_town_diagram = gf_assets / "game-town-concept.zh-CN.png"
    game_town_diagram = game_assets / "game-town-concept.zh-CN.png"
    loop_diagram = game_assets / "learning-loop.zh-CN.png"

    create_current_app_story_diagram(story_diagram)
    create_town_map(gf_town_diagram)
    create_town_map(game_town_diagram)
    create_learning_loop(loop_diagram)

    gf_docx = build_girlfriend_docx(story_diagram, gf_town_diagram)
    game_docx = build_game_plan_docx(game_town_diagram, loop_diagram)
    ppt_manifest = build_ppt_modules()

    manifest = {
        "generated_date": GENERATED_DATE,
        "language": "zh-CN",
        "girlfriend_docx": str(gf_docx),
        "game_plan_docx": str(game_docx),
        "girlfriend_assets": str(gf_assets),
        "game_assets": str(game_assets),
        **ppt_manifest,
    }
    GIRLFRIEND_ROOT.mkdir(parents=True, exist_ok=True)
    GAME_ROOT.mkdir(parents=True, exist_ok=True)
    (GIRLFRIEND_ROOT / "artifact-manifest.zh-CN.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (GAME_ROOT / "artifact-manifest.zh-CN.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
