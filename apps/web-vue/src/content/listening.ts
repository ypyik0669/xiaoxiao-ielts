import type { ListeningQuestion, ListeningSection } from '@/stores/listening'

const FILL = '填空' as const
const CHOICE = '选择' as const
const MATCH = '匹配' as const
const variantsPerScenario = 6

interface PublicListeningScenario {
  slug: string
  title: string
  sectionNumber: 1 | 2 | 3 | 4
  setting: string
}

const scenarios: PublicListeningScenario[] = [
  {
    slug: 'community-bike-scheme',
    title: 'Community Bike Scheme',
    sectionNumber: 1,
    setting: 'a phone call between a resident and a council transport officer',
  },
  {
    slug: 'student-housing-check',
    title: 'Student Housing Check',
    sectionNumber: 1,
    setting: 'a conversation at a university accommodation office',
  },
  {
    slug: 'wetland-visitor-centre',
    title: 'Wetland Visitor Centre',
    sectionNumber: 2,
    setting: 'a recorded announcement for visitors to a nature reserve',
  },
  {
    slug: 'local-history-exhibition',
    title: 'Local History Exhibition',
    sectionNumber: 2,
    setting: 'a museum briefing for weekend volunteers',
  },
  {
    slug: 'seminar-project-planning',
    title: 'Seminar Project Planning',
    sectionNumber: 3,
    setting: 'two students planning an assessed seminar project',
  },
  {
    slug: 'fieldwork-methods',
    title: 'Fieldwork Methods',
    sectionNumber: 3,
    setting: 'a tutorial discussion about geography fieldwork',
  },
  {
    slug: 'designing-quieter-schools',
    title: 'Designing Quieter Schools',
    sectionNumber: 4,
    setting: 'a lecture on architecture and learning environments',
  },
  {
    slug: 'urban-tree-monitoring',
    title: 'Urban Tree Monitoring',
    sectionNumber: 4,
    setting: 'a lecture about city ecology research',
  },
]

export const listeningSections: ListeningSection[] = scenarios.flatMap((scenario, scenarioIndex) =>
  Array.from({ length: variantsPerScenario }, (_, variantIndex) => {
    const idNumber = scenarioIndex * variantsPerScenario + variantIndex + 1
    const id = `l-s-${String(idNumber).padStart(3, '0')}`

    return {
      id,
      title: `Section ${scenario.sectionNumber}: ${scenario.title}`,
      sectionNumber: scenario.sectionNumber,
      description: `Original IELTS-style listening practice based on ${scenario.setting}. Focus: numbers, dates, paraphrase, and distractors.`,
      audioUrl: `/audio/listening/${id}.mp3`,
      questions: buildPublicListeningQuestions(),
    }
  }),
)

function buildPublicListeningQuestions(): ListeningQuestion[] {
  return [
    {
      id: 1,
      type: FILL,
      question: 'The appointment or visit is scheduled for ______.',
      userAnswer: '',
    },
    {
      id: 2,
      type: FILL,
      question: 'The reference code is ______.',
      userAnswer: '',
    },
    {
      id: 3,
      type: CHOICE,
      question: 'What is the main difficulty mentioned? A) a practical problem B) poor advertising C) lack of staff',
      userAnswer: '',
    },
    {
      id: 4,
      type: FILL,
      question: 'People should bring ______.',
      userAnswer: '',
    },
    {
      id: 5,
      type: MATCH,
      question: 'Which option is presented as the advantage of the first approach? A) speed B) priority or consistency C) lower price',
      userAnswer: '',
    },
    {
      id: 6,
      type: FILL,
      question: 'The exact starting time is ______.',
      userAnswer: '',
    },
    {
      id: 7,
      type: FILL,
      question: 'The organisers expect ______ people.',
      userAnswer: '',
    },
    {
      id: 8,
      type: FILL,
      question: 'People should report to ______.',
      userAnswer: '',
    },
    {
      id: 9,
      type: FILL,
      question: 'The full amount is ______.',
      userAnswer: '',
    },
    {
      id: 10,
      type: CHOICE,
      question: 'What is the final reminder about? A) an administrative reminder B) bring cash only C) avoid the first option',
      userAnswer: '',
    },
  ]
}
