import type { WritingPrompt } from '@/stores/writing'

const task2Topics = [
  'education', 'technology', 'health', 'environment', 'work', 'cities',
  'culture', 'media', 'transport', 'family', 'crime', 'globalisation',
]

const task2Frames = [
  'Some people think governments should invest more in {topic} than in other public services. To what extent do you agree or disagree?',
  'In many countries, {topic} is changing rapidly. What are the advantages and disadvantages of this development?',
  'Some people believe individuals are mainly responsible for problems related to {topic}, while others think governments should take the lead. Discuss both views and give your opinion.',
  'Problems connected with {topic} are becoming more common. What are the causes, and what solutions can you suggest?',
  'Do the benefits of recent changes in {topic} outweigh the drawbacks?',
]

const task1Subjects = [
  'the proportion of commuters using four transport modes',
  'the number of international students in three cities',
  'household spending across five categories',
  'energy production from four sources',
  'the stages in recycling glass bottles',
  'changes to a coastal town between 2000 and 2025',
]

export const writingPrompts: WritingPrompt[] = [
  ...Array.from({ length: 120 }, (_, index) => {
    const topic = task2Topics[index % task2Topics.length]
    const frame = task2Frames[index % task2Frames.length]
    return {
      id: `w-task2-${String(index + 1).padStart(3, '0')}`,
      type: 'task2' as const,
      title: titleCase(topic),
      prompt: frame.replaceAll('{topic}', topic),
      timeLimitMin: 40,
      checkpoints: [
        '有没有明确立场',
        '每段是否只有一个主论点',
        '是否给出解释而不仅是观点',
        '结论是否回扣立场',
      ],
    }
  }),
  ...Array.from({ length: 36 }, (_, index) => {
    const subject = task1Subjects[index % task1Subjects.length]
    return {
      id: `w-task1-${String(index + 1).padStart(3, '0')}`,
      type: 'task1' as const,
      title: `Task 1 ${index + 1}`,
      prompt: `The visual information shows ${subject}. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
      timeLimitMin: 20,
      checkpoints: [
        '有没有总览句',
        '是否选出主要特征',
        '是否完成关键比较',
        '是否避免无关解释',
      ],
    }
  }),
]

function titleCase(value: string) {
  return value.replace(/\b\w/g, char => char.toUpperCase())
}
