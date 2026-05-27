import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ErrorLog, Flashcard } from '@/types'

const mocks = vi.hoisted(() => ({
  requireSupabase: vi.fn(),
}))

vi.mock('@/lib/supabase', () => ({
  requireSupabase: mocks.requireSupabase,
}))

import {
  fetchErrorLogs,
  fetchDailyProgress,
  fetchLearningStats,
  recordRewardClaim,
  recordStreakRepair,
  fetchMockResults,
  logStudySession,
  saveErrorLog,
  saveDailyProgressToCloud,
  saveFlashcard,
  saveMockResult,
} from './dataService'

describe('dataService cloud sync', () => {
  beforeEach(() => {
    mocks.requireSupabase.mockReset()
  })

  it('maps fetched error logs from database columns to app fields', async () => {
    const order = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'err-1',
          user_id: 'user-1',
          skill: 'W',
          tag: 'cohesion',
          description: 'Needs clearer progression.',
          created_at: '2026-05-22',
          resolved: null,
        },
      ],
      error: null,
    })
    const eq = vi.fn(() => ({ order }))
    const select = vi.fn(() => ({ eq }))
    const from = vi.fn(() => ({ select }))
    mocks.requireSupabase.mockReturnValue({ from })

    const logs = await fetchErrorLogs('user-1')

    expect(from).toHaveBeenCalledWith('error_logs')
    expect(eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(logs).toEqual([
      {
        id: 'err-1',
        skill: 'W',
        tag: 'cohesion',
        description: 'Needs clearer progression.',
        createdAt: '2026-05-22',
        resolved: false,
      },
    ])
    expect('created_at' in logs[0]).toBe(false)
  })

  it('persists error log createdAt as created_at', async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: '11111111-1111-4111-8111-111111111111' }, error: null })
    const select = vi.fn(() => ({ single }))
    const upsert = vi.fn(() => ({ select }))
    const from = vi.fn(() => ({ upsert }))
    mocks.requireSupabase.mockReturnValue({ from })
    const errorLog: ErrorLog = {
      id: '11111111-1111-4111-8111-111111111111',
      skill: 'S',
      tag: 'fluency',
      description: 'Too many long pauses.',
      createdAt: '2026-05-21',
      resolved: true,
    }

    await saveErrorLog(errorLog, 'user-1')

    expect(from).toHaveBeenCalledWith('error_logs')
    expect(upsert).toHaveBeenCalledWith({
      id: '11111111-1111-4111-8111-111111111111',
      user_id: 'user-1',
      skill: 'S',
      tag: 'fluency',
      description: 'Too many long pauses.',
      resolved: true,
      created_at: '2026-05-21',
    })
  })

  it('omits legacy non-uuid error log ids so Postgres can generate a valid uuid', async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: '22222222-2222-4222-8222-222222222222' }, error: null })
    const select = vi.fn(() => ({ single }))
    const upsert = vi.fn(() => ({ select }))
    const from = vi.fn(() => ({ upsert }))
    mocks.requireSupabase.mockReturnValue({ from })

    await saveErrorLog({
      id: 'writing-123',
      skill: 'W',
      tag: 'task response',
      description: 'Needs clearer development.',
      createdAt: '2026-05-25',
    }, 'user-1')

    expect(upsert).toHaveBeenCalledWith({
      user_id: 'user-1',
      skill: 'W',
      tag: 'task response',
      description: 'Needs clearer development.',
      resolved: false,
      created_at: '2026-05-25',
    })
  })

  it('upserts flashcards by user-scoped seed card id', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null })
    const from = vi.fn(() => ({ upsert }))
    mocks.requireSupabase.mockReturnValue({ from })
    const card: Flashcard = {
      id: 'seed-topic-1',
      front: 'front',
      back: 'back',
      skillTags: ['R', 'W'],
      example: 'example',
      reviewMode: 'cloze',
      nextReview: '2026-05-22',
      intervalDays: 3,
      easeFactor: 2.6,
      reviewCount: 4,
    }

    await saveFlashcard(card, 'user-1')

    expect(from).toHaveBeenCalledWith('flashcards')
    expect(upsert).toHaveBeenCalledWith({
      id: 'seed-topic-1',
      user_id: 'user-1',
      front: 'front',
      back: 'back',
      skill_tags: ['R', 'W'],
      example: 'example',
      review_mode: 'cloze',
      next_review: '2026-05-22',
      interval_days: 3,
      ease_factor: 2.6,
      review_count: 4,
    }, { onConflict: 'user_id,id' })
  })

  it('records study sessions through the database RPC with an explicit local study date', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 'session-1', error: null })
    mocks.requireSupabase.mockReturnValue({ rpc })

    await logStudySession('user-1', 'vocab', 10, 10, {
      date: '2026-05-25',
      requestId: 'flashcard-session-1',
    })

    expect(rpc).toHaveBeenCalledWith('record_study_session', {
      p_skill: 'vocab',
      p_duration_min: 10,
      p_xp_earned: 10,
      p_study_date: '2026-05-25',
      p_request_id: 'flashcard-session-1',
    })
  })

  it('round-trips daily progress updated_at for conflict resolution', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({
      data: {
        study_date: '2026-05-27',
        done_task_ids: [1, 2],
        updated_at: '2026-05-27T01:00:00.000Z',
      },
      error: null,
    })
    const eqDate = vi.fn(() => ({ maybeSingle }))
    const eqUser = vi.fn(() => ({ eq: eqDate }))
    const select = vi.fn(() => ({ eq: eqUser }))
    const from = vi.fn(() => ({ select }))
    mocks.requireSupabase.mockReturnValue({ from })

    await expect(fetchDailyProgress('user-1', '2026-05-27')).resolves.toEqual({
      date: '2026-05-27',
      doneTaskIds: [1, 2],
      updatedAt: '2026-05-27T01:00:00.000Z',
    })
    expect(select).toHaveBeenCalledWith('study_date,done_task_ids,updated_at')
  })

  it('preserves local daily progress updatedAt when saving to cloud', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null })
    const from = vi.fn(() => ({ upsert }))
    mocks.requireSupabase.mockReturnValue({ from })

    await saveDailyProgressToCloud({
      date: '2026-05-27',
      doneTaskIds: [1],
      updatedAt: '2026-05-27T02:00:00.000Z',
    }, 'user-1')

    expect(upsert).toHaveBeenCalledWith({
      user_id: 'user-1',
      study_date: '2026-05-27',
      done_task_ids: [1],
      updated_at: '2026-05-27T02:00:00.000Z',
    }, { onConflict: 'user_id,study_date' })
  })

  it('saves mock results through the atomic database RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: '33333333-3333-4333-8333-333333333333', error: null })
    mocks.requireSupabase.mockReturnValue({ rpc })

    const id = await saveMockResult({
      date: '2026-05-25',
      scores: { L: 6, R: 6.5, W: 5.5, S: 6, overall: 6 },
      weaknesses: ['Task response'],
    }, 'user-1', {
      durationMin: 164,
      xpEarned: 50,
      requestId: 'mock-1',
    })

    expect(id).toBe('33333333-3333-4333-8333-333333333333')
    expect(rpc).toHaveBeenCalledWith('record_mock_result', {
      p_completed_at: '2026-05-25',
      p_scores: { L: 6, R: 6.5, W: 5.5, S: 6, overall: 6 },
      p_weaknesses: ['Task response'],
      p_duration_min: 164,
      p_xp_earned: 50,
      p_request_id: 'mock-1',
    })
  })

  it('rejects malformed mock scores instead of displaying them as zero bands', async () => {
    const order = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'mock-1',
          completed_at: '2026-05-25',
          scores: { L: 'bad', R: 6, W: 6, S: 6 },
          weaknesses: [],
        },
      ],
      error: null,
    })
    const eq = vi.fn(() => ({ order }))
    const select = vi.fn(() => ({ eq }))
    const from = vi.fn(() => ({ select }))
    mocks.requireSupabase.mockReturnValue({ from })

    await expect(fetchMockResults('user-1')).rejects.toThrow('Invalid mock result scores')
  })

  it('loads learning stats from the aggregate RPC instead of client-side full table scans', async () => {
    const single = vi.fn().mockResolvedValue({
      data: {
        total_xp: 20,
        current_streak: 1,
        best_streak: 2,
        draft2_count: 3,
        retake_count: 4,
        flashcard_review_count: 5,
        error_log_count: 6,
        mock_test_count: 7,
        last_study_date: '2026-05-25',
        weekly_mock_completed: true,
        claimed_reward_days: [5, 10],
        repaired_dates: ['2026-05-24'],
      },
      error: null,
    })
    const rpc = vi.fn(() => ({ single }))
    mocks.requireSupabase.mockReturnValue({ rpc })

    const stats = await fetchLearningStats('user-1', '2026-05-25')

    expect(rpc).toHaveBeenCalledWith('get_learning_stats', {
      p_user_id: 'user-1',
      p_today: '2026-05-25',
    })
    expect(stats.totalXP).toBe(20)
    expect(stats.weeklyMockCompleted).toBe(true)
    expect(stats.claimedRewardDays).toEqual([5, 10])
    expect(stats.repairedDates).toEqual(['2026-05-24'])
  })

  it('records reward claims through an idempotent database RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 'claim-1', error: null })
    mocks.requireSupabase.mockReturnValue({ rpc })

    await recordRewardClaim({
      milestoneDay: 20,
      amountYuan: 50,
      studyDate: '2026-05-26',
      requestId: 'reward-20',
    })

    expect(rpc).toHaveBeenCalledWith('record_reward_claim', {
      p_milestone_day: 20,
      p_amount_yuan: 50,
      p_study_date: '2026-05-26',
      p_request_id: 'reward-20',
    })
  })

  it('records streak repair puzzle completions through an idempotent database RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 'repair-1', error: null })
    mocks.requireSupabase.mockReturnValue({ rpc })

    await recordStreakRepair({
      missedDate: '2026-05-25',
      repairedAt: '2026-05-26',
      score: 3,
      requestId: 'repair-2026-05-25',
    })

    expect(rpc).toHaveBeenCalledWith('record_streak_repair', {
      p_missed_date: '2026-05-25',
      p_repaired_at: '2026-05-26',
      p_score: 3,
      p_request_id: 'repair-2026-05-25',
    })
  })
})
