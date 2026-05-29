import { isIeltsAnswerCorrect } from '@/services/ieltsAnswer'

export interface ObjectiveDiagnosticQuestion {
  id: number
  correctAnswer: string
}

export function scoreObjectiveAnswers(
  questions: ObjectiveDiagnosticQuestion[],
  answers: Record<number, string>,
) {
  return {
    correct: questions.filter(question => isIeltsAnswerCorrect(answers[question.id] ?? '', question.correctAnswer)).length,
    total: questions.length,
  }
}
