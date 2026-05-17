import type { ReadingPassage } from '@/stores/reading'

const topics = [
  'urban farming', 'sleep science', 'renewable energy', 'museum design',
  'language learning', 'marine ecology', 'public transport', 'memory',
]

export const readingPassages: ReadingPassage[] = Array.from({ length: 96 }, (_, index) => {
  const topic = topics[index % topics.length]
  const title = titleCase(topic)
  const content = buildPassage(topic, index)

  return {
    id: `r-p-${String(index + 1).padStart(3, '0')}`,
    title,
    wordCount: content.split(/\s+/).length,
    content,
    questions: [
      {
        id: 1,
        type: '填空',
        question: `The passage describes recent research into ______.`,
        correctAnswer: topic,
        userAnswer: '',
        paragraphRef: 1,
        synonyms: [{ original: topic, replacement: topic }],
      },
      {
        id: 2,
        type: '判断',
        question: 'The writer says all experts agree about the best solution. (True/False/Not Given)',
        correctAnswer: 'False',
        userAnswer: '',
        paragraphRef: 3,
        synonyms: [{ original: 'researchers remain divided', replacement: 'not all experts agree' }],
      },
      {
        id: 3,
        type: '选择',
        question: 'What is the main purpose of the final paragraph? A) introduce a new problem B) summarise practical implications C) reject previous findings',
        correctAnswer: 'B',
        userAnswer: '',
        paragraphRef: 5,
        synonyms: [{ original: 'practical implications', replacement: 'real-world use' }],
      },
      {
        id: 4,
        type: '填空',
        question: 'The study followed participants for ______ months.',
        correctAnswer: String((index % 6) + 3),
        userAnswer: '',
        paragraphRef: 2,
        synonyms: [{ original: 'months', replacement: 'months' }],
      },
      {
        id: 5,
        type: '匹配',
        question: 'Which paragraph discusses disagreement among researchers?',
        correctAnswer: '3',
        userAnswer: '',
        paragraphRef: 3,
        synonyms: [{ original: 'remain divided', replacement: 'disagreement' }],
      },
    ],
  }
})

function buildPassage(topic: string, index: number) {
  const months = (index % 6) + 3
  return `Recent interest in ${topic} has grown as researchers search for practical ways to improve everyday life. Although the field is not new, modern data collection has made it possible to compare results across larger groups and longer periods.

One recent study followed participants for ${months} months and recorded both direct outcomes and behavioural changes. The researchers found that small improvements often appeared before larger benefits became visible, suggesting that consistency matters more than short bursts of effort.

However, researchers remain divided about the best way to apply these findings. Some argue that highly structured programmes are essential, while others believe flexible systems are more realistic because people rarely behave in perfectly predictable ways.

Several case studies also show that context matters. Results from one city or school do not always transfer neatly to another, especially when local habits, cost, or infrastructure are different.

For this reason, the most useful lesson is not a single universal rule but a set of practical implications. Decision-makers should test ideas on a manageable scale, measure outcomes carefully, and adapt successful methods before expanding them further.`
}

function titleCase(value: string) {
  return value.replace(/\b\w/g, char => char.toUpperCase())
}
