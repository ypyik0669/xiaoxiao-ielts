import { FunctionsHttpError } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import type { ListeningQuestion } from '@/stores/listening'
import type { ReadingQuestion } from '@/stores/reading'

export interface ObjectiveScoreResult<TReviewQuestion> {
  correct: number
  total: number
  reviewQuestions: TReviewQuestion[]
  source: 'remote' | 'local'
}

export type ListeningReviewQuestion = ListeningQuestion & {
  correctAnswer?: string
  synonymNote?: string
  isCorrect: boolean
}

export type ReadingReviewQuestion = ReadingQuestion & {
  correctAnswer?: string
  synonyms?: { original: string; replacement: string }[]
  isCorrect: boolean
}

type ObjectiveSkill = 'L' | 'R'

export async function scoreListeningObjectiveAnswers(
  sectionId: string,
  questions: Pick<ListeningQuestion, 'id'>[],
  answers: Record<number, string>,
) {
  const result = await evaluateListeningAnswers(
    sectionId,
    questions.map(question => ({ ...question, userAnswer: answers[question.id] ?? '' } as ListeningQuestion)),
    { includeReview: false },
  )
  return { correct: result.correct, total: result.total }
}

export async function scoreReadingObjectiveAnswers(
  passageId: string,
  questions: Pick<ReadingQuestion, 'id'>[],
  answers: Record<number, string>,
) {
  const result = await evaluateReadingAnswers(
    passageId,
    questions.map(question => ({ ...question, userAnswer: answers[question.id] ?? '' } as ReadingQuestion)),
    { includeReview: false },
  )
  return { correct: result.correct, total: result.total }
}

export async function evaluateListeningAnswers(
  sectionId: string,
  questions: ListeningQuestion[],
  options: { includeReview?: boolean } = {},
): Promise<ObjectiveScoreResult<ListeningReviewQuestion>> {
  return evaluateObjectiveAnswers('L', sectionId, questions, options)
}

export async function evaluateReadingAnswers(
  passageId: string,
  questions: ReadingQuestion[],
  options: { includeReview?: boolean } = {},
): Promise<ObjectiveScoreResult<ReadingReviewQuestion>> {
  return evaluateObjectiveAnswers('R', passageId, questions, options)
}

async function evaluateObjectiveAnswers<TQuestion extends { id: number; userAnswer: string }, TReviewQuestion>(
  skill: ObjectiveSkill,
  contentId: string,
  questions: TQuestion[],
  options: { includeReview?: boolean },
): Promise<ObjectiveScoreResult<TReviewQuestion>> {
  if (import.meta.env.DEV) {
    return evaluateWithLocalAnswerKeys(skill, contentId, questions, options) as Promise<ObjectiveScoreResult<TReviewQuestion>>
  }

  const answers = Object.fromEntries(questions.map(question => [question.id, question.userAnswer]))
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Objective scoring requires the ielts-objective function.')
  }

  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) {
    throw new Error('请先登录，再提交听力/阅读客观题评分。')
  }

  const { data, error } = await supabase.functions.invoke('ielts-objective', {
    body: {
      action: 'score',
      skill,
      contentId,
      answers,
      includeReview: Boolean(options.includeReview),
    },
  })
  if (error) throw new Error(await readFunctionError(error))
  if (isObjectiveScoreResult<TReviewQuestion>(data)) {
    return {
      ...data,
      reviewQuestions: mergeRemoteReviewQuestions(questions, data.reviewQuestions, options.includeReview),
    }
  }
  throw new Error('Objective scoring returned an incomplete result.')
}

async function evaluateWithLocalAnswerKeys<TQuestion extends { id: number; userAnswer: string }>(
  skill: ObjectiveSkill,
  contentId: string,
  questions: TQuestion[],
  options: { includeReview?: boolean },
) {
  const local = await import('@/services/objectiveAnswerKeys.local')
  if (skill === 'L') {
    const listeningQuestions = questions as unknown as ListeningQuestion[]
    const reviewQuestions = local.getListeningReviewQuestions(contentId, listeningQuestions)
      .map(question => ({
        ...question,
        isCorrect: local.isListeningQuestionCorrect(contentId, question),
      }))
    return {
      correct: local.countCorrectListeningAnswers(contentId, listeningQuestions),
      total: questions.length,
      reviewQuestions: options.includeReview ? reviewQuestions : [],
      source: 'local' as const,
    }
  }

  const readingQuestions = questions as unknown as ReadingQuestion[]
  const reviewQuestions = readingQuestions.map(question => {
    const answerKey = local.getReadingAnswerKey(contentId, question.id)
    return {
      ...question,
      correctAnswer: answerKey?.correctAnswer ?? '',
      synonyms: answerKey?.synonyms ?? [],
      isCorrect: local.isReadingQuestionCorrect(contentId, question),
    }
  })
  return {
    correct: local.countCorrectReadingAnswers(contentId, readingQuestions),
    total: questions.length,
    reviewQuestions: options.includeReview ? reviewQuestions : [],
    source: 'local' as const,
  }
}

async function readFunctionError(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json()
      if (typeof body?.error === 'string' && body.error.trim()) return body.error
    } catch {
      // Fall through to generic error below.
    }
  }
  return error instanceof Error ? error.message : 'Objective scoring failed.'
}

function isObjectiveScoreResult<TReviewQuestion>(data: unknown): data is ObjectiveScoreResult<TReviewQuestion> {
  if (!isRecord(data)) return false
  return (
    typeof data.correct === 'number' &&
    typeof data.total === 'number' &&
    Array.isArray(data.reviewQuestions) &&
    (data.source === 'remote' || data.source === 'local')
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function mergeRemoteReviewQuestions<TQuestion extends { id: number; userAnswer: string }, TReviewQuestion>(
  questions: TQuestion[],
  reviewQuestions: TReviewQuestion[],
  includeReview = false,
) {
  if (!includeReview) return [] as TReviewQuestion[]
  const reviewById = new Map(
    (reviewQuestions as unknown[])
      .filter((question): question is Record<string, unknown> => isRecord(question))
      .map(question => [Number(question.id), question]),
  )

  return questions.map(question => ({
    ...question,
    ...(reviewById.get(question.id) ?? {}),
    userAnswer: question.userAnswer,
  } as TReviewQuestion))
}
