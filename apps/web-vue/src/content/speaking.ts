import type { CueCard } from '@/stores/speaking'

const part1Topics = [
  'Work & Studies', 'Home', 'Daily Routine', 'Technology', 'Transport',
  'Food', 'Weather', 'Friends', 'Reading', 'Shopping',
]

const part1PromptMap: Record<string, string[]> = {
  'Work & Studies': [
    'Do you work or are you a student?',
    'What do you enjoy most about your work or studies?',
    'What would you like to change about your daily routine there?',
  ],
  Home: [
    'What is your home like?',
    'Which room do you spend the most time in?',
    'Would you like to live in a different kind of home in the future?',
  ],
  'Daily Routine': [
    'What is the busiest part of your day?',
    'Do you prefer to study in the morning or in the evening?',
    'Is there anything you would like to change about your routine?',
  ],
  Technology: [
    'What technology do you use most often?',
    'Does technology make studying easier for you?',
    'Would you like to use less technology in your daily life?',
  ],
  Transport: [
    'How do you usually travel around your city?',
    'What do you like or dislike about public transport?',
    'Would you prefer to drive or use public transport in the future?',
  ],
  Food: [
    'What kind of food do you usually eat at home?',
    'Do you enjoy trying food from other countries?',
    'Has your taste in food changed since you were younger?',
  ],
  Weather: [
    'What kind of weather do you like most?',
    'Does the weather affect your mood?',
    'What do people usually do when the weather is very hot or cold?',
  ],
  Friends: [
    'How often do you meet your friends?',
    'What do you usually do together?',
    'Do you think friendships change as people get older?',
  ],
  Reading: [
    'Do you enjoy reading?',
    'What do you usually read for study or relaxation?',
    'Would you like to read more in the future?',
  ],
  Shopping: [
    'Do you prefer shopping online or in stores?',
    'What do you usually buy for yourself?',
    'Do you think people shop differently now compared with the past?',
  ],
}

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
    prompts: part1PromptMap[part1Topics[index % part1Topics.length]],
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
