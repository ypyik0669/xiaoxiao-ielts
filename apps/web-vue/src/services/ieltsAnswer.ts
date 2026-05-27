const NUMBER_WORDS = new Map<string, string>([
  ['zero', '0'],
  ['one', '1'],
  ['two', '2'],
  ['three', '3'],
  ['four', '4'],
  ['five', '5'],
  ['six', '6'],
  ['seven', '7'],
  ['eight', '8'],
  ['nine', '9'],
  ['ten', '10'],
  ['eleven', '11'],
  ['twelve', '12'],
  ['thirteen', '13'],
  ['fourteen', '14'],
  ['fifteen', '15'],
  ['sixteen', '16'],
  ['seventeen', '17'],
  ['eighteen', '18'],
  ['nineteen', '19'],
  ['twenty', '20'],
])

export function normalizeIeltsAnswer(answer: string) {
  return answer
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[-_]/g, ' ')
    .replace(/[.,;:!?()[\]{}"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function isIeltsAnswerCorrect(userAnswer: string, expectedAnswer: string) {
  const user = normalizeComparableAnswer(userAnswer)
  if (!user) return false

  return answerAlternatives(expectedAnswer).some((alternative) =>
    answersMatch(user, normalizeComparableAnswer(alternative)),
  )
}

function answerAlternatives(expectedAnswer: string) {
  return expectedAnswer
    .split(/\s*(?:\||\/)\s*/)
    .map(item => item.trim())
    .filter(Boolean)
}

function normalizeComparableAnswer(answer: string) {
  const normalized = normalizeIeltsAnswer(answer)
  return NUMBER_WORDS.get(normalized) ?? normalized
}

function answersMatch(user: string, expected: string) {
  if (!expected) return false
  if (user === expected) return true
  return stripSimplePlural(user) === stripSimplePlural(expected)
}

function stripSimplePlural(answer: string) {
  return answer
    .split(' ')
    .map(word => word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word)
    .join(' ')
}
