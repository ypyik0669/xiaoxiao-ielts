import { requireSupabase } from '@/lib/supabase'
import type { Flashcard, ErrorLog, RubricResult, SpeakingRubricResult } from '@/types'
import type { DailyTaskProgress, PrivateStudyProfile } from '@/services/privateStudyPlan'

// ===== Private Study Profile =====
export async function fetchPrivateProfile(userId: string): Promise<Partial<PrivateStudyProfile> | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('private_profiles')
    .select('*')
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
    .select('*')
    .eq('user_id', userId)
    .eq('study_date', date)
    .maybeSingle()

  if (error) throw error
  return data ? { date: data.study_date, doneTaskIds: data.done_task_ids || [] } : null
}

export async function saveDailyProgressToCloud(progress: DailyTaskProgress, userId: string) {
  const client = requireSupabase()
  const { error } = await client
    .from('daily_progress')
    .upsert({
      user_id: userId,
      study_date: progress.date,
      done_task_ids: progress.doneTaskIds,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,study_date' })

  if (error) throw error
}

// ===== Flashcards =====
export async function fetchFlashcards(userId: string): Promise<Flashcard[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('flashcards')
    .select('*')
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
    })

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
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as ErrorLog[]
}

export async function saveErrorLog(err: ErrorLog, userId: string) {
  const client = requireSupabase()
  const { error } = await client
    .from('error_logs')
    .upsert({
      id: err.id,
      user_id: userId,
      skill: err.skill,
      tag: err.tag,
      description: err.description,
      resolved: err.resolved ?? false,
    })

  if (error) throw error
}

// ===== Study Sessions =====
export async function fetchTodaySessions(userId: string) {
  const today = new Date().toISOString().split('T')[0]
  const client = requireSupabase()
  const { data, error } = await client
    .from('study_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', today)

  if (error) throw error
  return data
}

export async function logStudySession(
  userId: string, skill: string, durationMin: number, xpEarned: number
) {
  const client = requireSupabase()
  const { error } = await client.from('study_sessions').insert({
    user_id: userId,
    skill,
    duration_min: durationMin,
    xp_earned: xpEarned,
  })
  if (error) throw error
}

// ===== Helper =====
function mapFlashcard(row: any): Flashcard {
  return {
    id: row.id,
    front: row.front,
    back: row.back,
    skillTags: row.skill_tags || [],
    example: row.example || '',
    reviewMode: row.review_mode || 'cloze',
    nextReview: row.next_review || new Date().toISOString().split('T')[0],
    intervalDays: row.interval_days || 1,
    easeFactor: Number(row.ease_factor) || 2.5,
    reviewCount: row.review_count || 0,
  }
}

function mapPrivateProfile(row: any): Partial<PrivateStudyProfile> {
  return {
    learnerName: row.learner_name,
    currentBand: Number(row.current_band),
    targetBand: Number(row.target_band),
    examDate: row.exam_date,
    daytimeBlock: row.daytime_block,
    eveningBlock: row.evening_block,
    sleepTime: row.sleep_time,
    weakSkills: row.weak_skills || [],
  }
}
