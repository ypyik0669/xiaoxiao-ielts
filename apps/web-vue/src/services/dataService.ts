import { supabase } from '@/lib/supabase'
import type { Flashcard, ErrorLog } from '@/types'

// ===== Flashcards =====
export async function fetchFlashcards(userId: string): Promise<Flashcard[]> {
  const { data, error } = await supabase
    .from('flashcards')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map(mapFlashcard)
}

export async function saveFlashcard(card: Flashcard, userId: string) {
  const { error } = await supabase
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

// ===== Error Logs =====
export async function fetchErrorLogs(userId: string): Promise<ErrorLog[]> {
  const { data, error } = await supabase
    .from('error_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as ErrorLog[]
}

export async function saveErrorLog(err: ErrorLog, userId: string) {
  const { error } = await supabase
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
  const { data, error } = await supabase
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
  const { error } = await supabase.from('study_sessions').insert({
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
