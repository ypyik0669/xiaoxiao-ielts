import type { SkillKey, SkillScores } from '@/types'

export interface ObjectiveDiagnosticInput {
  correct: number
  total: number
}

export interface WritingDiagnosticInput {
  text: string
  checklist: {
    taskResponse: boolean
    structure: boolean
    lexicalRange: boolean
    grammarControl: boolean
  }
}

export interface SpeakingDiagnosticInput {
  transcript: string
  seconds: number
  checklist: {
    fluency: boolean
    lexicalRange: boolean
    grammarControl: boolean
    pronunciation: boolean
  }
}

export interface LocalDiagnosticInput {
  listening: ObjectiveDiagnosticInput
  reading: ObjectiveDiagnosticInput
  writing: WritingDiagnosticInput
  speaking: SpeakingDiagnosticInput
}

export interface DiagnosticWeakness {
  skill: SkillKey
  label: string
  score: number
  weakness: string
  evidence: string
}

export interface DiagnosticRoute {
  skill: SkillKey
  route: string
  title: string
  reason: string
}

export interface LocalDiagnosticResult {
  scores: SkillScores
  weaknesses: DiagnosticWeakness[]
  recommendedRoutes: DiagnosticRoute[]
}

const SKILL_META: Record<SkillKey, { label: string; route: string; title: string }> = {
  L: { label: '听力', route: '/listening', title: '听力定位训练' },
  R: { label: '阅读', route: '/reading', title: '阅读计时训练' },
  W: { label: '写作', route: '/writing', title: '写作一稿与二稿' },
  S: { label: '口语', route: '/speaking', title: '口语录音复盘' },
}

const SKILL_ORDER: SkillKey[] = ['L', 'R', 'W', 'S']

export function scoreLocalDiagnostic(input: LocalDiagnosticInput): LocalDiagnosticResult {
  const scores: SkillScores = {
    L: scoreObjectiveSkill(input.listening),
    R: scoreObjectiveSkill(input.reading),
    W: scoreWriting(input.writing),
    S: scoreSpeaking(input.speaking),
    overall: 0,
  }
  scores.overall = roundToHalf((scores.L + scores.R + scores.W + scores.S) / 4)

  const weaknesses = SKILL_ORDER.map((skill) => ({
    skill,
    label: SKILL_META[skill].label,
    score: scores[skill],
    weakness: describeWeakness(skill, scores[skill], input),
    evidence: describeEvidence(skill, input),
  }))
    .filter(item => item.score < 7)
    .sort((a, b) => a.score - b.score || SKILL_ORDER.indexOf(a.skill) - SKILL_ORDER.indexOf(b.skill))

  return {
    scores,
    weaknesses,
    recommendedRoutes: weaknesses.slice(0, 3).map((item) => ({
      skill: item.skill,
      route: SKILL_META[item.skill].route,
      title: SKILL_META[item.skill].title,
      reason: `先补${item.label}：${item.weakness}`,
    })),
  }
}

function scoreObjectiveSkill(input: ObjectiveDiagnosticInput): number {
  if (input.total <= 0) return 4
  const ratio = clamp(input.correct / input.total, 0, 1)
  if (ratio <= 0.4) return roundToHalf(4 + ratio * 2.5)
  return roundToHalf(5 + (ratio - 0.4) * 5.833)
}

function scoreWriting(input: WritingDiagnosticInput): number {
  const words = countWords(input.text)
  if (words === 0) return 4

  const checklistScore = Object.values(input.checklist).filter(Boolean).length * 0.35
  const lengthScore = words >= 180 ? 1.1 : words >= 120 ? 0.8 : words >= 70 ? 0.45 : words >= 20 ? 0.65 : 0.1
  const paragraphScore = input.text.split(/\n\s*\n/).filter(Boolean).length >= 2 ? 0.35 : 0
  return roundToHalf(clamp(4 + checklistScore + lengthScore + paragraphScore, 4, 8.5))
}

function scoreSpeaking(input: SpeakingDiagnosticInput): number {
  const words = countWords(input.transcript)
  if (words === 0 || input.seconds <= 0) return 4

  const checklistScore = Object.values(input.checklist).filter(Boolean).length * 0.35
  const durationScore = input.seconds >= 90 ? 0.9 : input.seconds >= 60 ? 0.65 : input.seconds >= 30 ? 0.55 : 0.1
  const wpm = (words / input.seconds) * 60
  const fluencyScore = wpm >= 85 && wpm <= 170 ? 0.35 : 0
  return roundToHalf(clamp(4 + checklistScore + durationScore + fluencyScore, 4, 8.5))
}

function describeWeakness(skill: SkillKey, score: number, input: LocalDiagnosticInput): string {
  if (skill === 'L') {
    return input.listening.total > 0
      ? `正确 ${input.listening.correct}/${input.listening.total}，优先练数字、同义替换和题干定位`
      : '缺少听力作答证据，先完成一组本地听力题'
  }
  if (skill === 'R') {
    return input.reading.total > 0
      ? `正确 ${input.reading.correct}/${input.reading.total}，优先练段落定位和判断题证据`
      : '缺少阅读作答证据，先完成一组本地阅读题'
  }
  if (skill === 'W') {
    const words = countWords(input.writing.text)
    if (words < 70) return '作文证据偏短，先补完整立场、主体段和例证'
    if (!input.writing.checklist.taskResponse) return '任务回应不稳，先补立场和扣题'
    if (!input.writing.checklist.structure) return '结构衔接不稳，先补段落主线'
    return score < 6 ? '语言准确度或词汇范围限制分数' : '继续用二稿提高准确度'
  }
  const words = countWords(input.speaking.transcript)
  if (words < 35) return '口语证据偏短，先补 45 秒以上连续回答'
  if (!input.speaking.checklist.fluency) return '流利度不稳，先练减少停顿和 filler'
  if (!input.speaking.checklist.lexicalRange) return '词汇范围偏窄，先补 topic vocabulary'
  return score < 6 ? '语法或发音自检仍有限制' : '继续用重录对比提升稳定性'
}

function describeEvidence(skill: SkillKey, input: LocalDiagnosticInput): string {
  if (skill === 'L') return `${input.listening.correct}/${input.listening.total} 题正确`
  if (skill === 'R') return `${input.reading.correct}/${input.reading.total} 题正确`
  if (skill === 'W') return `${countWords(input.writing.text)} 词，${Object.values(input.writing.checklist).filter(Boolean).length}/4 项自检通过`
  return `${countWords(input.speaking.transcript)} 词，${input.speaking.seconds} 秒，${Object.values(input.speaking.checklist).filter(Boolean).length}/4 项自检通过`
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function roundToHalf(value: number): number {
  return Math.round(value * 2) / 2
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
