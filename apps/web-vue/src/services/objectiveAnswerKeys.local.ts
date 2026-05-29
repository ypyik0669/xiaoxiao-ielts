import { listeningSections } from '@/content/listening'
import { readingPassages } from '@/content/reading'
import { listeningAnswerKeys, type ListeningAnswerKey } from '@/content/listeningObjective.local'
import { readingAnswerKeys, type ReadingAnswerKey } from '@/content/readingObjective.local'
import { isIeltsAnswerCorrect } from '@/services/ieltsAnswer'
import type { ListeningQuestion } from '@/stores/listening'
import type { ReadingQuestion } from '@/stores/reading'

export type ListeningReviewQuestion = ListeningQuestion & ListeningAnswerKey
export type ReadingReviewQuestion = ReadingQuestion & ReadingAnswerKey

export function countCorrectListeningAnswers(sectionId: string, questions: Pick<ListeningQuestion, 'id' | 'userAnswer'>[]) {
  return questions.filter(question => {
    return isListeningQuestionCorrect(sectionId, question)
  }).length
}

export function isListeningQuestionCorrect(sectionId: string, question: Pick<ListeningQuestion, 'id' | 'userAnswer'>) {
  const answerKey = getListeningAnswerKey(sectionId, question.id)
  return answerKey ? isIeltsAnswerCorrect(question.userAnswer, answerKey.correctAnswer) : false
}

export function scoreListeningObjectiveAnswers(
  sectionId: string,
  questions: Pick<ListeningQuestion, 'id'>[],
  answers: Record<number, string>,
) {
  return {
    correct: questions.filter(question => {
      const answerKey = getListeningAnswerKey(sectionId, question.id)
      return answerKey ? isIeltsAnswerCorrect(answers[question.id] ?? '', answerKey.correctAnswer) : false
    }).length,
    total: questions.length,
  }
}

export function scoreReadingObjectiveAnswers(
  passageId: string,
  questions: Pick<ReadingQuestion, 'id'>[],
  answers: Record<number, string>,
) {
  return {
    correct: questions.filter(question => {
      const answerKey = getReadingAnswerKey(passageId, question.id)
      return answerKey ? isIeltsAnswerCorrect(answers[question.id] ?? '', answerKey.correctAnswer) : false
    }).length,
    total: questions.length,
  }
}

export function countCorrectReadingAnswers(passageId: string, questions: Pick<ReadingQuestion, 'id' | 'userAnswer'>[]) {
  return questions.filter(question => isReadingQuestionCorrect(passageId, question)).length
}

export function isReadingQuestionCorrect(passageId: string, question: Pick<ReadingQuestion, 'id' | 'userAnswer'>) {
  const answerKey = getReadingAnswerKey(passageId, question.id)
  return answerKey ? isIeltsAnswerCorrect(question.userAnswer, answerKey.correctAnswer) : false
}

export function getListeningReviewQuestions(sectionId: string, questions: ListeningQuestion[]): ListeningReviewQuestion[] {
  return questions.map(question => ({
    ...question,
    ...(getListeningAnswerKey(sectionId, question.id) ?? { correctAnswer: '' }),
  }))
}

export function getReadingAnswerKey(passageId: string, questionId: number): ReadingAnswerKey | null {
  return readAnswerKey(readingAnswerKeys, passageId, questionId)
    ?? (passageId === 'r-full-mock' ? getFullReadingAnswerKeys()[questionId] : null)
    ?? null
}

export function getListeningAnswerKey(sectionId: string, questionId: number): ListeningAnswerKey | null {
  return readAnswerKey(listeningAnswerKeys, sectionId, questionId)
    ?? (sectionId === 'l-full-mock' ? getFullListeningAnswerKeys()[questionId] : null)
    ?? null
}

function readAnswerKey<T>(keys: Record<string, Record<number, T>>, contentId: string, questionId: number) {
  return keys[contentId]?.[questionId] ?? null
}

let fullListeningAnswerKeys: Record<number, ListeningAnswerKey> | null = null
function getFullListeningAnswerKeys() {
  if (fullListeningAnswerKeys) return fullListeningAnswerKeys
  let offset = 0
  fullListeningAnswerKeys = Object.fromEntries(
    [1, 2, 3, 4].flatMap((part) => {
      const section = listeningSections.find(item => item.sectionNumber === part)
      if (!section) return []
      const keys = listeningAnswerKeys[section.id] ?? {}
      const entries = section.questions.map((question, index) => [
        offset + index + 1,
        keys[question.id],
      ] as const)
      offset += section.questions.length
      return entries.filter((entry): entry is readonly [number, ListeningAnswerKey] => Boolean(entry[1]))
    }),
  )
  return fullListeningAnswerKeys
}

let fullReadingAnswerKeys: Record<number, ReadingAnswerKey> | null = null
function getFullReadingAnswerKeys() {
  if (fullReadingAnswerKeys) return fullReadingAnswerKeys
  let offset = 0
  fullReadingAnswerKeys = Object.fromEntries(
    readingPassages.slice(0, 3).flatMap((passage) => {
      const keys = readingAnswerKeys[passage.id] ?? {}
      const entries = passage.questions.map((question, index) => [
        offset + index + 1,
        keys[question.id],
      ] as const)
      offset += passage.questions.length
      return entries.filter((entry): entry is readonly [number, ReadingAnswerKey] => Boolean(entry[1]))
    }),
  )
  return fullReadingAnswerKeys
}
