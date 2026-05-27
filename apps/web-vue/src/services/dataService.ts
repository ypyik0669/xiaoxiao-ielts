import { requireSupabase } from '@/lib/supabase'
import type { Flashcard, ErrorLog, ReviewMode, RubricResult, SkillKey, SkillScores, SpeakingRubricResult } from '@/types'
import { todayIso } from '@/services/privateStudyPlan'
import type { DailyTaskProgress, PrivateStudyProfile } from '@/services/privateStudyPlan'

export interface CloudLearningStats {
  totalXP: number
  currentStreak: number
  bestStreak: number
  draft2Count: number
  retakeCount: number
  flashcardReviewCount: number
  errorLogCount: number
  mockTestCount: number
  earnedBadgeIds: string[]
  lastStudyDate: string
  recoveryCards: number
  weeklyMockCompleted: boolean
  claimedRewardDays: number[]
  repairedDates: string[]
}

export interface MockTestResult {
  id: string
  date: string
  scores: SkillScores
  weaknesses: string[]
}

interface StudySessionOptions {
  date?: string
  requestId?: string
}

interface MockResultOptions {
  durationMin: number
  xpEarned: number
  requestId?: string
}

interface RewardClaimInput {
  milestoneDay: number
  amountYuan: number
  studyDate: string
  requestId?: string
}

interface StreakRepairInput {
  missedDate: string
  repairedAt: string
  score: number
  requestId?: string
}

// ===== Private Study Profile =====
export async function fetchPrivateProfile(userId: string): Promise<Partial<PrivateStudyProfile> | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('private_profiles')
    .select('learner_name,current_band,target_band,exam_date,daytime_block,evening_block,sleep_time,weak_skills')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data ? mapPrivateProfile(data) : null
}

export async function savePrivateProfileToCloud(profile: PrivateStudyProfile, userId: string) {
  const client = requireSupabase()
  const { error } = await client
    .from('private_profiles')
    .upsert({
      user_id: userId,
      learner_name: profile.learnerName,
      current_band: profile.currentBand,
      target_band: profile.targetBand,
      exam_date: profile.examDate,
      daytime_block: profile.daytimeBlock,
      evening_block: profile.eveningBlock,
      sleep_time: profile.sleepTime,
      weak_skills: profile.weakSkills,
      updated_at: new Date().toISOString(),
    })

  if (error) throw error
}

export async function fetchDailyProgress(userId: string, date: string): Promise<DailyTaskProgress | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('daily_progress')
    .select('study_date,done_task_ids,updated_at')
    .eq('user_id', userId)
    .eq('study_date', date)
    .maybeSingle()

  if (error) throw error
  const row = data as DbDailyProgress | null
  return row ? { date: row.study_date, doneTaskIds: row.done_task_ids || [], updatedAt: row.updated_at ?? undefined } : null
}

export async function saveDailyProgressToCloud(progress: DailyTaskProgress, userId: string) {
  const client = requireSupabase()
  const { error } = await client
    .from('daily_progress')
    .upsert({
      user_id: userId,
      study_date: progress.date,
      done_task_ids: progress.doneTaskIds,
      updated_at: progress.updatedAt ?? new Date().toISOString(),
    }, { onConflict: 'user_id,study_date' })

  if (error) throw error
}

// ===== Flashcards =====
export async function fetchFlashcards(userId: string): Promise<Flashcard[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('flashcards')
    .select('id,front,back,skill_tags,example,review_mode,next_review,interval_days,ease_factor,review_count')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapFlashcard)
}

export async function saveFlashcard(card: Flashcard, userId: string) {
  const client = requireSupabase()
  const { error } = await client
    .from('flashcards')
    .upsert({
      id: card.id,
      user_id: userId,
      front: card.front,
      back: card.back,
      skill_tags: card.skillTags,
      example: card.example,
      review_mode: card.reviewMode,
      next_review: card.nextReview,
      interval_days: card.intervalDays,
      ease_factor: card.easeFactor,
      review_count: card.reviewCount,
    }, { onConflict: 'user_id,id' })

  if (error) throw error
}

// ===== Attempts =====
export async function saveWritingAttempt(input: {
  id?: string
  userId: string
  prompt: string
  taskType: 'task1' | 'task2'
  draft1: string
  draft2?: string
  rubric?: RubricResult
}) {
  const client = requireSupabase()
  const row = {
    ...(input.id ? { id: input.id } : {}),
    user_id: input.userId,
    prompt: input.prompt,
    task_type: input.taskType,
    draft1: input.draft1,
    draft2: input.draft2 || null,
    rubric: input.rubric ?? null,
    predicted_score: input.rubric?.predictedScore ?? null,
    provider: input.rubric?.provider ?? null,
    model: input.rubric?.model ?? null,
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await client
    .from('writing_attempts')
    .upsert(row)
    .select('id')
    .single()

  if (error) throw error
  return data.id as string
}

export async function saveSpeakingAttempt(input: {
  userId: string
  part: 1 | 2 | 3
  topic: string
  prompts: string[]
  durationSec: number
  result: SpeakingRubricResult
}) {
  const client = requireSupabase()
  const { error } = await client
    .from('speaking_attempts')
    .insert({
      user_id: input.userId,
      part: input.part,
      topic: input.topic,
      prompts: input.prompts,
      duration_sec: input.durationSec,
      transcript: input.result.transcript,
      rubric: input.result,
      predicted_score: input.result.predictedScore,
      provider: input.result.provider ?? null,
      model: input.result.model ?? null,
    })

  if (error) throw error
}

// ===== Error Logs =====
export async function fetchErrorLogs(userId: string): Promise<ErrorLog[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('error_logs')
    .select('id,skill,tag,description,created_at,resolved')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapErrorLog)
}

export async function saveErrorLog(err: ErrorLog, userId: string) {
  const client = requireSupabase()
  const row = {
    ...(isUuid(err.id) ? { id: err.id } : {}),
    user_id: userId,
    skill: err.skill,
    tag: err.tag,
    description: err.description,
    resolved: err.resolved ?? false,
    created_at: err.createdAt,
  }
  const { data, error } = await client
    .from('error_logs')
    .upsert(row)
    .select('id')
    .single()

  if (error) throw error
  return data.id as string
}

// ===== Study Sessions =====
export async function fetchTodaySessions(userId: string) {
  const today = todayIso()
  const client = requireSupabase()
  const { data, error } = await client
    .from('study_sessions')
    .select('id,user_id,date,skill,duration_min,xp_earned')
    .eq('user_id', userId)
    .eq('date', today)

  if (error) throw error
  return data
}

export async function logStudySession(
  userId: string,
  skill: string,
  durationMin: number,
  xpEarned: number,
  options: StudySessionOptions = {},
) {
  const client = requireSupabase()
  const { data, error } = await client.rpc('record_study_session', {
    p_skill: skill,
    p_duration_min: durationMin,
    p_xp_earned: xpEarned,
    p_study_date: options.date ?? todayIso(),
    p_request_id: options.requestId ?? crypto.randomUUID(),
  })
  if (error) throw error
  return data as string
}

// ===== Mock Tests =====
export async function fetchMockResults(userId: string): Promise<MockTestResult[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('mock_results')
    .select('id,completed_at,scores,weaknesses')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapMockResult)
}

export async function saveMockResult(
  result: Omit<MockTestResult, 'id'>,
  userId: string,
  options: MockResultOptions = { durationMin: 0, xpEarned: 0 },
) {
  const client = requireSupabase()
  const { data, error } = await client.rpc('record_mock_result', {
    p_completed_at: result.date,
    p_scores: result.scores,
    p_weaknesses: result.weaknesses,
    p_duration_min: options.durationMin,
    p_xp_earned: options.xpEarned,
    p_request_id: options.requestId ?? crypto.randomUUID(),
  })

  if (error) throw error
  return data as string
}

export async function fetchLearningStats(userId: string, today = todayIso()): Promise<CloudLearningStats> {
  const client = requireSupabase()
  const { data, error } = await client
    .rpc('get_learning_stats', {
      p_user_id: userId,
      p_today: today,
    })
    .single()
  if (error) throw error
  const stats = (data ?? {}) as Partial<DbLearningStats>

  return {
    totalXP: Number(stats.total_xp ?? 0),
    currentStreak: Number(stats.current_streak ?? 0),
    bestStreak: Number(stats.best_streak ?? 0),
    draft2Count: Number(stats.draft2_count ?? 0),
    retakeCount: Number(stats.retake_count ?? 0),
    flashcardReviewCount: Number(stats.flashcard_review_count ?? 0),
    errorLogCount: Number(stats.error_log_count ?? 0),
    mockTestCount: Number(stats.mock_test_count ?? 0),
    earnedBadgeIds: [],
    lastStudyDate: stats.last_study_date ?? '',
    recoveryCards: 0,
    weeklyMockCompleted: Boolean(stats.weekly_mock_completed),
    claimedRewardDays: Array.isArray(stats.claimed_reward_days)
      ? stats.claimed_reward_days.map(Number).filter(Number.isFinite)
      : [],
    repairedDates: Array.isArray(stats.repaired_dates)
      ? stats.repaired_dates.filter((item): item is string => typeof item === 'string')
      : [],
  }
}

export async function recordRewardClaim(input: RewardClaimInput) {
  const client = requireSupabase()
  const { data, error } = await client.rpc('record_reward_claim', {
    p_milestone_day: input.milestoneDay,
    p_amount_yuan: input.amountYuan,
    p_study_date: input.studyDate,
    p_request_id: input.requestId ?? crypto.randomUUID(),
  })
  if (error) throw error
  return data as string
}

export async function recordStreakRepair(input: StreakRepairInput) {
  const client = requireSupabase()
  const { data, error } = await client.rpc('record_streak_repair', {
    p_missed_date: input.missedDate,
    p_repaired_at: input.repairedAt,
    p_score: input.score,
    p_request_id: input.requestId ?? crypto.randomUUID(),
  })
  if (error) throw error
  return data as string
}

// ===== Helper =====
type DbFlashcard = {
  id: string
  front: string
  back: string
  skill_tags: string[] | null
  example: string | null
  review_mode: string | null
  next_review: string | null
  interval_days: number | null
  ease_factor: number | string | null
  review_count: number | null
}

type DbErrorLog = {
  id: string
  skill: string
  tag: string
  description: string
  created_at: string
  resolved: boolean | null
}

type DbPrivateProfile = {
  learner_name: string | null
  current_band: number | string | null
  target_band: number | string | null
  exam_date: string | null
  daytime_block: string | null
  evening_block: string | null
  sleep_time: string | null
  weak_skills: string[] | null
}

type DbDailyProgress = {
  study_date: string
  done_task_ids: number[] | null
  updated_at: string | null
}

type DbMockResult = {
  id: string
  completed_at: string
  scores: unknown
  weaknesses: string[] | null
}

type DbLearningStats = {
  total_xp: number
  current_streak: number
  best_streak: number
  draft2_count: number
  retake_count: number
  flashcard_review_count: number
  error_log_count: number
  mock_test_count: number
  last_study_date: string | null
  weekly_mock_completed: boolean
  claimed_reward_days: number[] | null
  repaired_dates: string[] | null
}

function mapFlashcard(row: DbFlashcard): Flashcard {
  return {
    id: row.id,
    front: row.front,
    back: row.back,
    skillTags: (row.skill_tags || []).filter(isSkillKey),
    example: row.example || '',
    reviewMode: isReviewMode(row.review_mode) ? row.review_mode : 'cloze',
    nextReview: row.next_review || new Date().toISOString().split('T')[0],
    intervalDays: row.interval_days || 1,
    easeFactor: Number(row.ease_factor) || 2.5,
    reviewCount: row.review_count || 0,
  }
}

function mapErrorLog(row: DbErrorLog): ErrorLog {
  return {
    id: row.id,
    skill: assertSkillKey(row.skill),
    tag: row.tag,
    description: row.description,
    createdAt: row.created_at,
    resolved: row.resolved ?? false,
  }
}

function mapPrivateProfile(row: DbPrivateProfile): Partial<PrivateStudyProfile> {
  return {
    learnerName: row.learner_name ?? undefined,
    currentBand: Number(row.current_band),
    targetBand: Number(row.target_band),
    examDate: row.exam_date ?? undefined,
    daytimeBlock: row.daytime_block ?? undefined,
    eveningBlock: row.evening_block ?? undefined,
    sleepTime: row.sleep_time ?? undefined,
    weakSkills: (row.weak_skills || []).filter(isSkillKey),
  }
}

function mapMockResult(row: DbMockResult): MockTestResult {
  return {
    id: row.id,
    date: row.completed_at,
    scores: mapSkillScores(row.scores),
    weaknesses: row.weaknesses || [],
  }
}

function mapSkillScores(scores: unknown): SkillScores {
  if (!isRecord(scores)) throw new Error('Invalid mock result scores.')
  const L = readBand(scores.L)
  const R = readBand(scores.R)
  const W = readBand(scores.W)
  const S = readBand(scores.S)
  const overall = scores.overall === undefined
    ? Math.round(((L + R + W + S) / 4) * 2) / 2
    : readBand(scores.overall)
  return { L, R, W, S, overall }
}

function readBand(value: unknown): number {
  const band = Number(value)
  if (!Number.isFinite(band) || band < 0 || band > 9 || Math.round(band * 4) / 4 !== band) {
    throw new Error('Invalid mock result scores.')
  }
  return band
}

function assertSkillKey(value: string): SkillKey {
  if (isSkillKey(value)) return value
  throw new Error(`Invalid skill key: ${value}`)
}

function isSkillKey(value: string): value is SkillKey {
  return value === 'L' || value === 'R' || value === 'W' || value === 'S'
}

function isReviewMode(value: string | null): value is ReviewMode {
  return value === 'cloze' || value === 'translation' || value === 'audio'
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
