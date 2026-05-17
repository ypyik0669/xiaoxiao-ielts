import type { ListeningSection } from '@/stores/listening'

const scenarios = [
  'library orientation', 'course planning', 'museum booking', 'student housing',
  'research meeting', 'campus transport', 'volunteer project', 'seminar registration',
]

export const listeningSections: ListeningSection[] = Array.from({ length: 96 }, (_, index) => {
  const scenario = scenarios[index % scenarios.length]
  const count = (index % 5) + 3
  const date = `June ${10 + (index % 15)}th`

  return {
    id: `l-s-${String(index + 1).padStart(3, '0')}`,
    title: `Section ${((index % 4) + 1)}: ${titleCase(scenario)}`,
    sectionNumber: ((index % 4) + 1) as 1 | 2 | 3 | 4,
    description: `围绕 ${scenario} 的训练材料，重点练习数字、改写和定位。`,
    audioUrl: '',
    questions: [
      {
        id: 1,
        type: '填空',
        question: 'The session focuses on ______.',
        correctAnswer: scenario,
        userAnswer: '',
        synonymNote: `${scenario} → main topic`,
      },
      {
        id: 2,
        type: '填空',
        question: 'There are ______ key stages in the process.',
        correctAnswer: String(count),
        userAnswer: '',
        synonymNote: `a total of ${count} → ${count}`,
      },
      {
        id: 3,
        type: '填空',
        question: 'The next appointment is on ______.',
        correctAnswer: date,
        userAnswer: '',
        synonymNote: `the ${10 + (index % 15)}th of June → ${date}`,
      },
      {
        id: 4,
        type: '选择',
        question: 'What problem is mentioned? A) cost B) timing C) location',
        correctAnswer: ['A', 'B', 'C'][index % 3],
        userAnswer: '',
        synonymNote: 'listen for paraphrase, not exact wording',
      },
      {
        id: 5,
        type: '填空',
        question: 'Participants should bring their ______.',
        correctAnswer: ['passport', 'notebook', 'student card'][index % 3],
        userAnswer: '',
        synonymNote: 'required item',
      },
    ],
    transcript: `Speaker: Welcome to today's ${scenario} session. We will move through ${count} key stages before the final review.
Assistant: The next appointment is on the ${10 + (index % 15)}th of June, so please make a note of that date.
Speaker: Most participants find the ${['cost', 'timing', 'location'][index % 3]} the most difficult part at first, but it becomes easier once the process is clear.
Assistant: Please remember to bring your ${['passport', 'notebook', 'student card'][index % 3]} when you arrive.`,
  }
})

function titleCase(value: string) {
  return value.replace(/\b\w/g, char => char.toUpperCase())
}
