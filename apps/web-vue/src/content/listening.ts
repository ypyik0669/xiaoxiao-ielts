import type { ListeningSection } from '@/stores/listening'

const FILL = '填空' as const
const CHOICE = '选择' as const
const MATCH = '匹配' as const

interface ListeningScenario {
  slug: string
  title: string
  sectionNumber: 1 | 2 | 3 | 4
  setting: string
  speakers: [string, string]
  topic: string
  basePlace: string
  issue: string
  item: string
  contrast: string
}

const scenarios: ListeningScenario[] = [
  {
    slug: 'community-bike-scheme',
    title: 'Community Bike Scheme',
    sectionNumber: 1,
    setting: 'a phone call between a resident and a council transport officer',
    speakers: ['Resident', 'Officer'],
    topic: 'joining a neighbourhood bicycle-borrowing scheme',
    basePlace: 'Harbour Road depot',
    issue: 'a refundable deposit',
    item: 'photo identification',
    contrast: 'annual members can reserve bikes before casual users',
  },
  {
    slug: 'student-housing-check',
    title: 'Student Housing Check',
    sectionNumber: 1,
    setting: 'a conversation at a university accommodation office',
    speakers: ['Student', 'Adviser'],
    topic: 'checking into a shared flat before the semester starts',
    basePlace: 'Maple Court',
    issue: 'a delayed room inspection',
    item: 'signed tenancy form',
    contrast: 'kitchen equipment is supplied, but bedding is not',
  },
  {
    slug: 'wetland-visitor-centre',
    title: 'Wetland Visitor Centre',
    sectionNumber: 2,
    setting: 'a recorded announcement for visitors to a nature reserve',
    speakers: ['Guide', 'Visitor'],
    topic: 'planning a half-day visit to a restored wetland',
    basePlace: 'North Hide',
    issue: 'paths that close after heavy rain',
    item: 'waterproof shoes',
    contrast: 'the eastern trail is quieter, while the western trail has better views',
  },
  {
    slug: 'local-history-exhibition',
    title: 'Local History Exhibition',
    sectionNumber: 2,
    setting: 'a museum briefing for weekend volunteers',
    speakers: ['Coordinator', 'Volunteer'],
    topic: 'helping visitors use a temporary exhibition',
    basePlace: 'Gallery Three',
    issue: 'limited space for school groups',
    item: 'visitor-count sheet',
    contrast: 'photography is allowed in the entrance area but not near loaned objects',
  },
  {
    slug: 'seminar-project-planning',
    title: 'Seminar Project Planning',
    sectionNumber: 3,
    setting: 'two students planning a assessed seminar project',
    speakers: ['Mina', 'Jonah'],
    topic: 'dividing research tasks for a presentation on public health messaging',
    basePlace: 'media lab',
    issue: 'too many examples from one country',
    item: 'ethics checklist',
    contrast: 'survey data gives breadth, while interview data gives detail',
  },
  {
    slug: 'fieldwork-methods',
    title: 'Fieldwork Methods',
    sectionNumber: 3,
    setting: 'a tutorial discussion about geography fieldwork',
    speakers: ['Tutor', 'Student'],
    topic: 'choosing reliable methods for measuring street temperatures',
    basePlace: 'central market',
    issue: 'measurements taken at different times',
    item: 'calibrated thermometer',
    contrast: 'fixed sensors are consistent, whereas mobile readings cover more streets',
  },
  {
    slug: 'designing-quieter-schools',
    title: 'Designing Quieter Schools',
    sectionNumber: 4,
    setting: 'a lecture on architecture and learning environments',
    speakers: ['Lecturer', 'Student'],
    topic: 'how classroom acoustics affect concentration',
    basePlace: 'new science block',
    issue: 'hard surfaces that reflect sound',
    item: 'ceiling panels',
    contrast: 'open-plan areas encourage collaboration but increase distraction',
  },
  {
    slug: 'urban-tree-monitoring',
    title: 'Urban Tree Monitoring',
    sectionNumber: 4,
    setting: 'a lecture about city ecology research',
    speakers: ['Lecturer', 'Assistant'],
    topic: 'using citizen reports to monitor tree health',
    basePlace: 'Riverside district',
    issue: 'reports that confuse drought stress with disease',
    item: 'leaf-condition chart',
    contrast: 'satellite images reveal broad patterns, while street reports explain local causes',
  },
]

const variants = [
  { day: '12 June', time: '9:30 a.m.', number: '18', code: 'B47', cost: '£25', note: 'morning slots are less crowded' },
  { day: '18 June', time: '11:15 a.m.', number: '24', code: 'K62', cost: '£30', note: 'staff need final numbers by Friday' },
  { day: '21 June', time: '2:40 p.m.', number: '16', code: 'M19', cost: '£18', note: 'the entrance desk closes early on Sundays' },
  { day: '3 July', time: '10:05 a.m.', number: '32', code: 'R08', cost: '£42', note: 'large groups should arrive ten minutes early' },
  { day: '9 July', time: '1:20 p.m.', number: '20', code: 'S55', cost: '£15', note: 'online forms are checked before arrival' },
  { day: '15 July', time: '4:10 p.m.', number: '28', code: 'T73', cost: '£36', note: 'participants receive a reminder the day before' },
]

export const listeningSections: ListeningSection[] = scenarios.flatMap((scenario, scenarioIndex) =>
  variants.map((variant, variantIndex) => {
    const idNumber = scenarioIndex * variants.length + variantIndex + 1
    const transcript = buildTranscript(scenario, variant)

    return {
      id: `l-s-${String(idNumber).padStart(3, '0')}`,
      title: `Section ${scenario.sectionNumber}: ${scenario.title}`,
      sectionNumber: scenario.sectionNumber,
      description: `Original IELTS-style listening practice based on ${scenario.setting}. Focus: numbers, dates, paraphrase, and distractors.`,
      audioUrl: '',
      questions: [
        {
          id: 1,
          type: FILL,
          question: 'The appointment or visit is scheduled for ______.',
          correctAnswer: variant.day,
          userAnswer: '',
          synonymNote: `not this week / moved to -> ${variant.day}`,
        },
        {
          id: 2,
          type: FILL,
          question: 'The reference code is ______.',
          correctAnswer: variant.code,
          userAnswer: '',
          synonymNote: `booking reference / project code -> ${variant.code}`,
        },
        {
          id: 3,
          type: CHOICE,
          question: `What is the main difficulty mentioned? A) ${scenario.issue} B) poor advertising C) lack of staff`,
          correctAnswer: 'A',
          userAnswer: '',
          synonymNote: `problem / complication -> ${scenario.issue}`,
        },
        {
          id: 4,
          type: FILL,
          question: 'People should bring ______.',
          correctAnswer: scenario.item,
          userAnswer: '',
          synonymNote: `remember to take / required item -> ${scenario.item}`,
        },
        {
          id: 5,
          type: MATCH,
          question: 'Which option is presented as the advantage of the first approach? A) speed B) priority or consistency C) lower price',
          correctAnswer: 'B',
          userAnswer: '',
          synonymNote: `reserve before / consistent / reliable -> priority or consistency`,
        },
      ],
      transcript,
    }
  }),
)

function buildTranscript(scenario: ListeningScenario, variant: typeof variants[number]) {
  const [firstSpeaker, secondSpeaker] = scenario.speakers

  return `${firstSpeaker}: I am calling about ${scenario.topic}. I saw two different dates online, so I want to check the correct one before I make arrangements.
${secondSpeaker}: The earlier notice was printed before the timetable changed. The session now takes place on ${variant.day} at ${variant.time}, and the place to report to is ${scenario.basePlace}.
${firstSpeaker}: Thanks. Do I need to quote anything when I arrive?
${secondSpeaker}: Yes. Please give the reference code ${variant.code}. We are expecting ${variant.number} people, so it helps us find your details quickly.
${firstSpeaker}: Is there a charge?
${secondSpeaker}: The full amount is ${variant.cost}, but the common problem is not the price. The issue is ${scenario.issue}, which people often miss because it is mentioned in the second email rather than the first.
${firstSpeaker}: I will check that carefully. Is there anything else I should bring?
${secondSpeaker}: Bring ${scenario.item}. Without it, staff can still answer questions, but they cannot complete the registration or record your results.
${firstSpeaker}: I also noticed two options in the instructions. Which one is better?
${secondSpeaker}: It depends on your aim. ${scenario.contrast}. For most people, the first option is safer because it gives either priority or more consistent information. One final note: ${variant.note}.`
}
