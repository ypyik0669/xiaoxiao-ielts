import type { CueCard } from '@/stores/speaking'

const part1Topics = [
  'Work & Studies', 'Home', 'Daily Routine', 'Technology', 'Transport',
  'Food', 'Weather', 'Friends', 'Reading', 'Shopping',
]

const part2Topics = [
  'Describe a useful skill you learned',
  'Describe a place you enjoy visiting',
  'Describe a person who gave you good advice',
  'Describe an object you use often',
  'Describe a memorable journey',
  'Describe a time you solved a problem',
  'Describe a book or film you liked',
  'Describe an activity you do to relax',
  'Describe a change in your hometown',
  'Describe a goal you want to achieve',
]

const part3Topics = [
  'Education & Skills',
  'Cities & Transport',
  'Technology & Society',
  'Health & Lifestyle',
  'Culture & Media',
  'Work & Future',
  'Environment & Policy',
  'Family & Community',
  'Travel & Globalisation',
  'Consumption & Choice',
]

export const speakingCueSets: CueCard[] = [
  ...Array.from({ length: 80 }, (_, index) => ({
    id: `s-part1-${String(index + 1).padStart(3, '0')}`,
    part: 1 as const,
    topic: part1Topics[index % part1Topics.length],
    prompts: [
      `Do you often think about ${part1Topics[index % part1Topics.length].toLowerCase()}?`,
      `Has your opinion about this changed since childhood?`,
      `Would you like this to be different in the future?`,
    ],
    prepTimeSec: 0,
    targetTimeSec: 30,
  })),
  ...Array.from({ length: 80 }, (_, index) => ({
    id: `s-part2-${String(index + 1).padStart(3, '0')}`,
    part: 2 as const,
    topic: part2Topics[index % part2Topics.length],
    prompts: [
      'What it was',
      'When it happened',
      'Who was involved',
      'And explain why it was meaningful to you',
    ],
    followUps: [
      'Why do people remember experiences like this?',
      'How might this become more common in the future?',
    ],
    prepTimeSec: 60,
    targetTimeSec: 120,
  })),
  ...Array.from({ length: 80 }, (_, index) => ({
    id: `s-part3-${String(index + 1).padStart(3, '0')}`,
    part: 3 as const,
    topic: part3Topics[index % part3Topics.length],
    prompts: [
      `How has ${part3Topics[index % part3Topics.length].toLowerCase()} changed in recent years?`,
      `What problems can appear in this area?`,
      `What should governments or schools do next?`,
    ],
    prepTimeSec: 0,
    targetTimeSec: 60,
  })),
]
