// apps/web-vue/src/types/index.ts

// 用户
export interface User {
  id: string
  name: string
  targetBand: number
  examDate: string
}

// 目标
export interface Goal {
  userId: string
  currentBand: number
  targetBand: number
  weeks: number
}

// 技能分数
export interface SkillScores {
  L: number
  R: number
  W: number
  S: number
  overall: number
}

export type SkillKey = 'L' | 'R' | 'W' | 'S'

// 技能颜色映射
export const SKILL_COLORS: Record<SkillKey, string> = {
  L: '#6f91d8',
  R: '#8e7bd8',
  W: '#c99361',
  S: '#6ab996',
}

export const SKILL_LABELS: Record<SkillKey, string> = {
  L: '听力',
  R: '阅读',
  W: '写作',
  S: '口语',
}

// 学习会话
export interface StudySession {
  id: string
  userId: string
  date: string
  skill: SkillKey | 'vocab'
  durationMin: number
  xpEarned: number
}

// 任务
export interface Task {
  id: number
  skill: SkillKey | 'vocab'
  title: string
  duration: string
  minutes: number
  done: boolean
  route: string
  contentId?: string
}

// 写作尝试
export interface WritingAttempt {
  id: string
  sessionId: string
  prompt: string
  draft1: string
  draft2?: string
  rubric?: RubricResult
}

// Rubric 评分维度
export interface RubricDimension {
  score: number
  tags: string[]
  suggestion: string
}

export type ConfidenceLevel = 'low' | 'medium' | 'high'

export interface ScoreRange {
  low: number
  high: number
}

export interface LimitingFeature {
  code: string
  label: string
  severity: 'warning' | 'major' | 'critical'
  maxBand: number
  evidence: string
}

export interface WritingRevisionComparison {
  direction: 'improved' | 'regressed' | 'mixed' | 'unchanged'
  summary: string
  scoreDelta?: number
  changedCriteria: {
    key: 'TR' | 'CC' | 'LR' | 'GRA'
    before: number
    after: number
    comment: string
  }[]
  nextAction: string
}

// Rubric 结果
export interface RubricResult {
  TR: RubricDimension
  CC: RubricDimension
  LR: RubricDimension
  GRA: RubricDimension
  predictedScore: number
  scoreRange?: ScoreRange
  confidence?: ConfidenceLevel
  limitingFeatures?: LimitingFeature[]
  rubricVersion?: string
  topPriority: string
  examinerSummary?: string
  bandRationale?: string
  evidence?: {
    dimension: 'TR' | 'CC' | 'LR' | 'GRA'
    issue: string
    excerpt?: string
    fix: string
  }[]
  rewritePlan?: string[]
  revisionComparison?: WritingRevisionComparison
  source?: 'ai' | 'heuristic'
  provider?: 'gemini' | 'deepseek'
  model?: string
  warning?: string
}

// 闪卡
export type ReviewMode = 'cloze' | 'translation' | 'audio'

export interface Flashcard {
  id: string
  front: string
  back: string
  skillTags: SkillKey[]
  example: string
  reviewMode: ReviewMode
  nextReview: string
  intervalDays: number
  easeFactor: number
  reviewCount: number
}

// 错误日志
export interface ErrorLog {
  id: string
  skill: SkillKey
  tag: string
  description: string
  createdAt: string
  resolved?: boolean
}

// 徽章
export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  earnedAt?: string
}

// 周报
export interface WeeklyReport {
  weekStart: string
  completionRate: number
  avgBandPrediction: number
  topWeakTags: string[]
  coachNote: string
}

// 口语录音分析
export interface SpeakingAnalysis {
  pauseRatio: number
  fillerRatio: number
  repeatRatio: number
  wordsPerMinute: number
  speakingTimeSec: number
  fillerWords: { word: string; count: number }[]
}

export interface SpeakingRubricResult {
  FC: RubricDimension
  LR: RubricDimension
  GRA: RubricDimension
  P: RubricDimension
  predictedScore: number
  topPriority: string
  transcript: string
  fillerWords: { word: string; count: number }[]
  pauseCount: number
  repeatRatio: number
  scoreRange?: ScoreRange
  confidence?: ConfidenceLevel
  limitingFeatures?: LimitingFeature[]
  rubricVersion?: string
  bandRationale?: string
  examinerSummary?: string
  evidence?: {
    dimension: 'FC' | 'LR' | 'GRA' | 'P'
    issue: string
    excerpt?: string
    fix: string
  }[]
  nextDrills?: string[]
  source?: 'ai'
  provider?: 'gemini'
  model?: string
  warning?: string
}

// 教练留言
export interface CoachNote {
  id: string
  note: string
  coachName: string
  createdAt: string
}

// XP 规则
export const XP_RULES: Record<string, number> = {
  complete_draft1: 10,
  complete_draft2: 25,
  complete_recording: 10,
  complete_retake: 20,
  complete_error_log: 15,
  flashcard_session: 10,
  daily_task_all_done: 30,
  weekly_mock_test: 50,
  maintain_streak: 5,
}
