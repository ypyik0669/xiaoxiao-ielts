export interface ListeningAnswerKey {
  correctAnswer: string
  synonymNote?: string
}

interface ListeningScenario {
  title: string
  speakers: [string, string]
  topic: string
  basePlace: string
  issue: string
  item: string
  contrast: string
}

const scenarios: ListeningScenario[] = [
  {
    title: 'Community Bike Scheme',
    speakers: ['Resident', 'Officer'],
    topic: 'joining a neighbourhood bicycle-borrowing scheme',
    basePlace: 'Harbour Road depot',
    issue: 'a refundable deposit',
    item: 'photo identification',
    contrast: 'annual members can reserve bikes before casual users',
  },
  {
    title: 'Student Housing Check',
    speakers: ['Student', 'Adviser'],
    topic: 'checking into a shared flat before the semester starts',
    basePlace: 'Maple Court',
    issue: 'a delayed room inspection',
    item: 'signed tenancy form',
    contrast: 'kitchen equipment is supplied, but bedding is not',
  },
  {
    title: 'Wetland Visitor Centre',
    speakers: ['Guide', 'Visitor'],
    topic: 'planning a half-day visit to a restored wetland',
    basePlace: 'North Hide',
    issue: 'paths that close after heavy rain',
    item: 'waterproof shoes',
    contrast: 'the eastern trail is quieter, while the western trail has better views',
  },
  {
    title: 'Local History Exhibition',
    speakers: ['Coordinator', 'Volunteer'],
    topic: 'helping visitors use a temporary exhibition',
    basePlace: 'Gallery Three',
    issue: 'limited space for school groups',
    item: 'visitor-count sheet',
    contrast: 'photography is allowed in the entrance area but not near loaned objects',
  },
  {
    title: 'Seminar Project Planning',
    speakers: ['Mina', 'Jonah'],
    topic: 'dividing research tasks for a presentation on public health messaging',
    basePlace: 'media lab',
    issue: 'too many examples from one country',
    item: 'ethics checklist',
    contrast: 'survey data gives breadth, while interview data gives detail',
  },
  {
    title: 'Fieldwork Methods',
    speakers: ['Tutor', 'Student'],
    topic: 'choosing reliable methods for measuring street temperatures',
    basePlace: 'central market',
    issue: 'measurements taken at different times',
    item: 'calibrated thermometer',
    contrast: 'fixed sensors are consistent, whereas mobile readings cover more streets',
  },
  {
    title: 'Designing Quieter Schools',
    speakers: ['Lecturer', 'Student'],
    topic: 'how classroom acoustics affect concentration',
    basePlace: 'new science block',
    issue: 'hard surfaces that reflect sound',
    item: 'ceiling panels',
    contrast: 'open-plan areas encourage collaboration but increase distraction',
  },
  {
    title: 'Urban Tree Monitoring',
    speakers: ['Lecturer', 'Assistant'],
    topic: 'using citizen reports to monitor tree health',
    basePlace: 'Riverside district',
    issue: 'reports that confuse drought stress with disease',
    item: 'leaf-condition chart',
    contrast: 'satellite images reveal broad patterns, while street reports explain local causes',
  },
]

const variants = [
  { day: '12 June', time: '9:30 a.m.', number: '18', code: 'B47', cost: 'GBP25', note: 'morning slots are less crowded' },
  { day: '18 June', time: '11:15 a.m.', number: '24', code: 'K62', cost: 'GBP30', note: 'staff need final numbers by Friday' },
  { day: '21 June', time: '2:40 p.m.', number: '16', code: 'M19', cost: 'GBP18', note: 'the entrance desk closes early on Sundays' },
  { day: '3 July', time: '10:05 a.m.', number: '32', code: 'R08', cost: 'GBP42', note: 'large groups should arrive ten minutes early' },
  { day: '9 July', time: '1:20 p.m.', number: '20', code: 'S55', cost: 'GBP15', note: 'online forms are checked before arrival' },
  { day: '15 July', time: '4:10 p.m.', number: '28', code: 'T73', cost: 'GBP36', note: 'participants receive a reminder the day before' },
]

export const listeningAnswerKeys: Record<string, Record<number, ListeningAnswerKey>> = Object.fromEntries(
  scenarios.flatMap((scenario, scenarioIndex) =>
    variants.map((variant, variantIndex) => {
      const id = listeningId(scenarioIndex, variantIndex)
      return [
        id,
        {
          1: { correctAnswer: variant.day, synonymNote: `not this week / moved to -> ${variant.day}` },
          2: { correctAnswer: variant.code, synonymNote: `booking reference / project code -> ${variant.code}` },
          3: { correctAnswer: 'A', synonymNote: `problem / complication -> ${scenario.issue}` },
          4: { correctAnswer: scenario.item, synonymNote: `remember to take / required item -> ${scenario.item}` },
          5: { correctAnswer: 'B', synonymNote: 'reserve before / consistent / reliable -> priority or consistency' },
          6: { correctAnswer: variant.time, synonymNote: `takes place at / starts at -> ${variant.time}` },
          7: { correctAnswer: variant.number, synonymNote: `expecting / final numbers -> ${variant.number}` },
          8: { correctAnswer: scenario.basePlace, synonymNote: `place to report to / meeting point -> ${scenario.basePlace}` },
          9: { correctAnswer: variant.cost, synonymNote: `full amount / charge -> ${variant.cost}` },
          10: { correctAnswer: 'A', synonymNote: `one final note / reminder -> ${variant.note}` },
        },
      ] as const
    }),
  ),
)

export const listeningPlaybackScripts: Record<string, string> = Object.fromEntries(
  scenarios.flatMap((scenario, scenarioIndex) =>
    variants.map((variant, variantIndex) => [
      listeningId(scenarioIndex, variantIndex),
      buildTranscript(scenario, variant),
    ] as const),
  ),
)

function listeningId(scenarioIndex: number, variantIndex: number) {
  return `l-s-${String(scenarioIndex * variants.length + variantIndex + 1).padStart(3, '0')}`
}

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
