# 小小雅思（Xiaoxiao IELTS）

小小雅思是一个面向中文母语学习者的 IELTS 备考 Web 应用。项目目标不是做一个静态题库，而是把「诊断评估 → 学习计划 → 听说读写训练 → 模考 → 复盘 → 间隔复习」组织成一个可持续的学习闭环。

当前仓库已经包含可运行的 Vue 3 前端、Supabase 认证与数据同步、AI 写作/口语评分 Edge Functions、RLS 数据库迁移、模考与复习状态管理，以及一套面向部署和校准的工程文档。

## 核心能力

- **账号与学习档案**：基于 Supabase Auth 的登录、个人资料、学习目标和偏好配置。
- **诊断与计划**：诊断测试、分数画像、私有化学习计划和每日任务生成。
- **听说读写专项训练**：Listening、Reading、Writing、Speaking 四项独立训练流，包含计时、答题、评分和反馈状态。
- **AI 评分闭环**：写作与口语通过 Supabase Edge Functions 调用模型服务，前端只持有公开配置，服务端密钥留在 Supabase Secrets。
- **模考与复盘**：跨技能 mock exam、历史记录、错题归因、复习页和教练视图。
- **闪卡与间隔复习**：词汇/知识点卡片、到期复习、SM-2 风格复习状态。
- **学习激励**：XP、徽章、连续学习、补签/修复 streak、现金奖励规则原型。
- **工程化验证**：Vitest 单元测试、Playwright E2E 测试、TypeScript 类型检查和生产构建脚本。

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | Vue 3、Vite、TypeScript、Vue Router、Pinia |
| 样式 | 全局 CSS token、响应式布局、暗色主题 |
| 后端 | Supabase Auth、Postgres、RLS、RPC、Edge Functions |
| AI | Gemini / DeepSeek 兼容的服务端评分函数 |
| 测试 | Vitest、Vue Test Utils、Playwright |
| 部署 | EdgeOne Pages 静态托管 + Supabase Edge Functions |

## 仓库结构

```text
.
├── apps/
│   └── web-vue/                 # Vue 3 + Vite 前端应用
│       ├── src/
│       │   ├── components/       # 训练、仪表盘、模考、闪卡等组件
│       │   ├── pages/            # 路由页面
│       │   ├── router/           # 路由与鉴权守卫
│       │   ├── services/         # Supabase、评分、内容、音频、计划等服务
│       │   ├── stores/           # Pinia 状态管理
│       │   ├── styles/           # 全局样式与主题
│       │   └── main.ts
│       ├── e2e/                  # Playwright 测试
│       └── package.json
├── content/                      # 本地题库、样例内容和学习素材
├── docs/                         # 架构图谱、AI 校准、外部来源说明
├── packages/
│   └── ielts-scoring/            # 共享 IELTS 评分逻辑
├── supabase/
│   ├── functions/                # Edge Functions：AI 评分、健康检查等
│   └── migrations/               # 数据库 schema、RLS、RPC 和安全修复
├── EDGEONE_DEPLOYMENT.md         # EdgeOne Pages 部署说明
└── SUPABASE_SETUP.md             # Supabase 初始化与函数部署说明
```

## 快速开始

### 1. 准备环境

- Node.js 18 或更高版本
- npm（也可以自行替换为 pnpm/yarn）
- 可选：Supabase CLI，用于部署数据库迁移和 Edge Functions

### 2. 安装依赖

```bash
cd apps/web-vue
npm install
```

### 3. 配置环境变量

复制示例文件并填入你自己的 Supabase 项目配置：

```bash
cp .env.example .env
```

前端只需要公开配置：

```bash
VITE_SUPABASE_URL=https://YOUR_SUPABASE_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
VITE_ROUTER_MODE=hash
```

不要把以下值写进前端 `.env`、源码或公开仓库：

- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_DB_PASSWORD`
- `GEMINI_API_KEY`
- `DEEPSEEK_API_KEY`
- 任何数据库连接串、私钥、OAuth client secret 或 CI/CD token

这些值应放在 Supabase Secrets、部署平台 Secrets 或本机未提交的 `.env.local` 中。

### 4. 启动开发服务器

```bash
npm run dev
```

默认会启动 Vite 开发服务器。路由默认使用 hash 模式，便于静态托管和刷新兼容。

## 常用脚本

在 `apps/web-vue` 目录下运行：

```bash
npm run dev        # 本地开发
npm run typecheck  # TypeScript / Vue 类型检查
npm run test       # Vitest 单元测试
npm run test:e2e   # Playwright E2E 测试
npm run build      # 生产构建
npm run serve      # 本地预览生产构建
```

## Supabase 后端

Supabase 相关内容位于 `supabase/`：

- `migrations/`：数据库表、RLS、RPC、权限收紧和审计修复。
- `functions/score-writing`：写作评分函数。
- `functions/score-speaking`：口语评分函数。
- `functions/ai-health`：AI 服务健康检查。
- `functions/ielts-objective`：客观题答案校验函数。

部署前请先阅读 `SUPABASE_SETUP.md`。生产密钥必须通过 `supabase secrets set ...` 配置，不应提交到 Git。

## 部署

静态前端可部署到 EdgeOne Pages 或其他静态托管平台。

EdgeOne Pages 推荐配置：

```text
Build root: repository root
Build command: cd apps/web-vue && npm run build
Output directory: apps/web-vue/dist
Node version: 22.11.0
```

部署平台只配置 `VITE_` 开头的前端公开变量。AI 服务密钥、Supabase service role、数据库密码等必须留在 Supabase 或部署平台的服务端 Secret 系统中。

## 开源安全说明

本仓库按开源项目方式组织：

- `.env`、`.env.local`、`.env.*.local`、`node_modules/`、`dist/`、日志和本地测试产物已加入 `.gitignore`。
- 前端示例环境变量使用占位符，不包含真实服务端密钥。
- Supabase service role、数据库密码、模型 API key、CI/CD token 不应出现在源码、README、Issue、PR 或截图中。
- Supabase URL 与 anon/publishable key 属于浏览器端公开配置，但如果你不希望暴露真实项目，请使用占位符文档，并为开源版本单独创建 Supabase 项目。

如果你准备正式公开仓库，建议在发布前额外运行一次 secrets 扫描，并确认 Git 历史中没有需要清理的旧提交。

## 文档

- `docs/code-map/xiaoxiao-ielts-architecture.md`：当前系统架构图谱。
- `docs/ai-scoring-calibration.md`：AI 评分校准思路。
- `docs/external-ielts-sources.md`：外部 IELTS 资料来源说明。
- `EDGEONE_DEPLOYMENT.md`：EdgeOne Pages 部署说明。
- `SUPABASE_SETUP.md`：Supabase 初始化、迁移和 Edge Functions 部署说明。

## 许可证

当前仓库尚未声明开源许可证。正式开源前请根据你的目标选择并添加 `LICENSE` 文件，例如 MIT、Apache-2.0 或其他合适许可证。
