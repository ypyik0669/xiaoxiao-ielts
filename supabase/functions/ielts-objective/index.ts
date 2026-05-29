type Skill = 'L' | 'R'
type Action = 'score' | 'playback-script'

interface ObjectivePayload {
  action: Action
  skill: Skill
  contentId: string
  answers?: Record<string, unknown>
  includeReview?: boolean
}

interface ListeningAnswerKey {
  correctAnswer: string
  synonymNote?: string
}

interface ReadingAnswerKey {
  correctAnswer: string
  synonyms: { original: string; replacement: string }[]
}

interface ListeningScenario {
  speakers: [string, string]
  topic: string
  basePlace: string
  issue: string
  item: string
  contrast: string
}

interface ReadingTopic {
  field: string
  benefit: string
  limitation: string
  disagreement: string
  implication: string
}

class PublicError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const numberWords = new Map<string, string>([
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

const listeningScenarios: ListeningScenario[] = [
  {
    speakers: ['Resident', 'Officer'],
    topic: 'joining a neighbourhood bicycle-borrowing scheme',
    basePlace: 'Harbour Road depot',
    issue: 'a refundable deposit',
    item: 'photo identification',
    contrast: 'annual members can reserve bikes before casual users',
  },
  {
    speakers: ['Student', 'Adviser'],
    topic: 'checking into a shared flat before the semester starts',
    basePlace: 'Maple Court',
    issue: 'a delayed room inspection',
    item: 'signed tenancy form',
    contrast: 'kitchen equipment is supplied, but bedding is not',
  },
  {
    speakers: ['Guide', 'Visitor'],
    topic: 'planning a half-day visit to a restored wetland',
    basePlace: 'North Hide',
    issue: 'paths that close after heavy rain',
    item: 'waterproof shoes',
    contrast: 'the eastern trail is quieter, while the western trail has better views',
  },
  {
    speakers: ['Coordinator', 'Volunteer'],
    topic: 'helping visitors use a temporary exhibition',
    basePlace: 'Gallery Three',
    issue: 'limited space for school groups',
    item: 'visitor-count sheet',
    contrast: 'photography is allowed in the entrance area but not near loaned objects',
  },
  {
    speakers: ['Mina', 'Jonah'],
    topic: 'dividing research tasks for a presentation on public health messaging',
    basePlace: 'media lab',
    issue: 'too many examples from one country',
    item: 'ethics checklist',
    contrast: 'survey data gives breadth, while interview data gives detail',
  },
  {
    speakers: ['Tutor', 'Student'],
    topic: 'choosing reliable methods for measuring street temperatures',
    basePlace: 'central market',
    issue: 'measurements taken at different times',
    item: 'calibrated thermometer',
    contrast: 'fixed sensors are consistent, whereas mobile readings cover more streets',
  },
  {
    speakers: ['Lecturer', 'Student'],
    topic: 'how classroom acoustics affect concentration',
    basePlace: 'new science block',
    issue: 'hard surfaces that reflect sound',
    item: 'ceiling panels',
    contrast: 'open-plan areas encourage collaboration but increase distraction',
  },
  {
    speakers: ['Lecturer', 'Assistant'],
    topic: 'using citizen reports to monitor tree health',
    basePlace: 'Riverside district',
    issue: 'reports that confuse drought stress with disease',
    item: 'leaf-condition chart',
    contrast: 'satellite images reveal broad patterns, while street reports explain local causes',
  },
]

const listeningVariants = [
  { day: '12 June', time: '9:30 a.m.', number: '18', code: 'B47', cost: 'GBP25', note: 'morning slots are less crowded' },
  { day: '18 June', time: '11:15 a.m.', number: '24', code: 'K62', cost: 'GBP30', note: 'staff need final numbers by Friday' },
  { day: '21 June', time: '2:40 p.m.', number: '16', code: 'M19', cost: 'GBP18', note: 'the entrance desk closes early on Sundays' },
  { day: '3 July', time: '10:05 a.m.', number: '32', code: 'R08', cost: 'GBP42', note: 'large groups should arrive ten minutes early' },
  { day: '9 July', time: '1:20 p.m.', number: '20', code: 'S55', cost: 'GBP15', note: 'online forms are checked before arrival' },
  { day: '15 July', time: '4:10 p.m.', number: '28', code: 'T73', cost: 'GBP36', note: 'participants receive a reminder the day before' },
]

const readingTopics: ReadingTopic[] = [
  {
    field: 'urban economics',
    benefit: 'they create low-risk opportunities for small food businesses',
    limitation: 'noise complaints can rise when markets expand into residential streets',
    disagreement: 'whether strict design rules protect local character or make stalls look artificial',
    implication: 'cities should treat night markets as managed public spaces rather than temporary entertainment',
  },
  {
    field: 'public health planning',
    benefit: 'libraries already have trusted staff and indoor seating',
    limitation: 'opening hours do not always match the hottest part of the day',
    disagreement: 'whether cooling services should be advertised broadly or targeted at vulnerable residents',
    implication: 'climate adaptation can use familiar civic buildings before expensive new facilities are built',
  },
  {
    field: 'urban ecology',
    benefit: 'small plots can cool pavements and attract insects within a few seasons',
    limitation: 'young trees need regular watering before their roots are established',
    disagreement: 'whether tiny forests should prioritise native species or hardy mixed planting',
    implication: 'success depends less on planting day publicity than on several years of maintenance',
  },
  {
    field: 'transport psychology',
    benefit: 'clear expectations reduce conflict between passengers',
    limitation: 'rules are difficult to enforce during crowded peak services',
    disagreement: 'whether polite reminders work better than formal penalties',
    implication: 'designing travel etiquette requires social cues as well as written rules',
  },
  {
    field: 'consumer decision-making',
    benefit: 'simple front-of-pack labels help rushed shoppers compare products',
    limitation: 'some consumers ignore labels when buying familiar brands',
    disagreement: 'whether colour-coded warnings encourage healthier choices or oversimplify nutrition',
    implication: 'label design should support quick decisions without hiding detailed information',
  },
  {
    field: 'workplace education',
    benefit: 'remote placements widen access for students who cannot relocate',
    limitation: 'informal learning is weaker when interns rarely observe office routines',
    disagreement: 'whether virtual internships should copy office schedules or use shorter project sprints',
    implication: 'good remote placements need deliberate mentoring rather than constant video meetings',
  },
  {
    field: 'environmental design',
    benefit: 'students can see how planted areas slow storm water',
    limitation: 'maintenance is often forgotten during exam periods and holidays',
    disagreement: 'whether schools should choose low-maintenance designs or involve pupils in regular care',
    implication: 'education and infrastructure goals are strongest when maintenance becomes part of learning',
  },
  {
    field: 'health communication',
    benefit: 'trained community translators can explain local idioms and practical instructions',
    limitation: 'confidentiality becomes harder when interpreters know patients socially',
    disagreement: 'whether clinics should rely on local bilingual workers or remote professional services',
    implication: 'language access requires both linguistic accuracy and patient trust',
  },
]

const readingVariants = [
  { months: 4, sample: 36, location: 'inner-city districts', outcome: 'attendance rose steadily', caveat: 'results were strongest where managers adjusted opening times' },
  { months: 5, sample: 42, location: 'suburban neighbourhoods', outcome: 'complaints fell after signs were redesigned', caveat: 'the effect weakened when volunteers were unavailable' },
  { months: 6, sample: 58, location: 'coastal towns', outcome: 'participation increased among first-time users', caveat: 'seasonal tourism made some figures harder to interpret' },
  { months: 7, sample: 64, location: 'university precincts', outcome: 'users reported greater confidence', caveat: 'the study did not measure long-term costs' },
  { months: 8, sample: 71, location: 'mixed-income areas', outcome: 'small behaviour changes appeared before measurable savings', caveat: 'researchers could not separate design effects from local publicity' },
  { months: 9, sample: 88, location: 'rapidly growing suburbs', outcome: 'staff reported fewer repeated questions', caveat: 'the sample included more regular users than occasional visitors' },
]

const listeningAnswerKeys = buildListeningAnswerKeys()
const readingAnswerKeys = buildReadingAnswerKeys()

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405)
  }

  try {
    await requireSignedInUser(request)
    const payload = await readPayload(request)

    if (payload.action === 'playback-script') {
      throw new PublicError(410, 'Listening playback scripts are no longer exposed. Use the licensed audio asset on the client.')
    }

    return json(scoreObjective(payload))
  } catch (error) {
    if (error instanceof PublicError) {
      return json({ error: error.message }, error.status)
    }

    return json({ error: 'Objective IELTS service failed.' }, 500)
  }
})

async function requireSignedInUser(request: Request): Promise<{ id: string }> {
  const authorization = request.headers.get('authorization') || ''
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')

  if (!authorization.startsWith('Bearer ') || !supabaseUrl || !supabaseAnonKey) {
    throw new PublicError(401, 'Please sign in before using IELTS objective scoring.')
  }

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { authorization, apikey: supabaseAnonKey },
  })

  if (!response.ok) {
    throw new PublicError(401, 'Please sign in before using IELTS objective scoring.')
  }

  const user = await response.json()
  if (!user?.id) throw new PublicError(401, 'Please sign in before using IELTS objective scoring.')
  return { id: user.id }
}

async function readPayload(request: Request): Promise<ObjectivePayload> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw new PublicError(400, 'Invalid JSON request body.')
  }

  if (!isRecord(body)) throw new PublicError(400, 'Invalid request body.')
  if (body.action !== 'score' && body.action !== 'playback-script') throw new PublicError(400, 'Invalid action.')
  if (body.skill !== 'L' && body.skill !== 'R') throw new PublicError(400, 'Invalid skill.')
  if (typeof body.contentId !== 'string' || !body.contentId.trim()) throw new PublicError(400, 'Invalid contentId.')

  return {
    action: body.action,
    skill: body.skill,
    contentId: body.contentId,
    answers: isRecord(body.answers) ? body.answers : {},
    includeReview: body.includeReview === true,
  }
}

function scoreObjective(payload: ObjectivePayload) {
  const answerKeys = readAnswerKeys(payload.skill, payload.contentId)
  const answers = normalizeAnswers(payload.answers ?? {})
  const reviewQuestions = Object.entries(answerKeys)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([rawId, answerKey]) => {
      const id = Number(rawId)
      const userAnswer = answers[id] ?? ''
      const isCorrect = isIeltsAnswerCorrect(userAnswer, answerKey.correctAnswer)
      return {
        id,
        userAnswer,
        isCorrect,
      }
    })

  return {
    correct: reviewQuestions.filter(question => question.isCorrect).length,
    total: reviewQuestions.length,
    reviewQuestions: payload.includeReview ? reviewQuestions : [],
    source: 'remote' as const,
  }
}

function readAnswerKeys(skill: Skill, contentId: string) {
  if (skill === 'L') {
    if (contentId === 'l-full-mock') return remapFullListeningKeys()
    const keys = listeningAnswerKeys[contentId]
    if (!keys) throw new PublicError(404, 'Listening content was not found.')
    return keys
  }

  if (contentId === 'r-full-mock') return remapFullReadingKeys()
  const keys = readingAnswerKeys[contentId]
  if (!keys) throw new PublicError(404, 'Reading content was not found.')
  return keys
}

function normalizeAnswers(answers: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(answers)
      .map(([id, value]) => [Number(id), typeof value === 'string' ? value : String(value ?? '')] as const)
      .filter(([id]) => Number.isInteger(id) && id > 0),
  )
}

function buildListeningAnswerKeys(): Record<string, Record<number, ListeningAnswerKey>> {
  return Object.fromEntries(
    listeningScenarios.flatMap((scenario, scenarioIndex) =>
      listeningVariants.map((variant, variantIndex) => [
        listeningId(scenarioIndex, variantIndex),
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
      ] as const),
    ),
  )
}

function buildReadingAnswerKeys(): Record<string, Record<number, ReadingAnswerKey>> {
  return Object.fromEntries(
    readingTopics.flatMap((topic, topicIndex) =>
      readingVariants.map((variant, variantIndex) => {
        const passagePart = ((variantIndex % 3) + 1) as 1 | 2 | 3
        const keys: Record<number, ReadingAnswerKey> = {
          1: { correctAnswer: topic.field, synonyms: [{ original: topic.field, replacement: 'area of research' }] },
          2: { correctAnswer: String(variant.months), synonyms: [{ original: `${variant.months} months`, replacement: 'length of study' }] },
          3: { correctAnswer: 'False', synonyms: [{ original: topic.disagreement, replacement: 'not all researchers agreed' }] },
          4: { correctAnswer: '3', synonyms: [{ original: topic.limitation, replacement: 'practical weakness' }] },
          5: { correctAnswer: 'B', synonyms: [{ original: topic.implication, replacement: 'practical lesson' }] },
          6: { correctAnswer: variant.location, synonyms: [{ original: variant.location, replacement: 'where the study took place' }] },
          7: { correctAnswer: String(variant.sample), synonyms: [{ original: `${variant.sample} participants`, replacement: 'sample size' }] },
          8: { correctAnswer: variant.outcome, synonyms: [{ original: variant.outcome, replacement: 'early findings' }] },
          9: { correctAnswer: 'A', synonyms: [{ original: topic.benefit, replacement: 'clearest advantage' }] },
          10: { correctAnswer: '4', synonyms: [{ original: 'Researchers also disagreed', replacement: 'different policy positions' }] },
          11: { correctAnswer: topic.disagreement, synonyms: [{ original: topic.disagreement, replacement: 'central disagreement' }] },
          12: { correctAnswer: variant.caveat, synonyms: [{ original: variant.caveat, replacement: 'important caveat' }] },
          13: {
            correctAnswer: 'True',
            synonyms: [{ original: 'revise the scheme before claiming that it can be copied elsewhere', replacement: 'revise before wider claims' }],
          },
        }

        if (passagePart === 3) {
          keys[14] = {
            correctAnswer: 'A',
            synonyms: [{ original: 'another group warned that too much control could remove the local flexibility', replacement: 'another group warned' }],
          }
        }

        return [readingId(topicIndex, variantIndex), keys] as const
      }),
    ),
  )
}

function remapFullListeningKeys() {
  const sectionIds = ['l-s-001', 'l-s-013', 'l-s-025', 'l-s-037']
  let offset = 0
  return Object.fromEntries(
    sectionIds.flatMap((sectionId) => {
      const keys = listeningAnswerKeys[sectionId] ?? {}
      const entries = Object.entries(keys).map(([id, key]) => [offset + Number(id), key] as const)
      offset += Object.keys(keys).length
      return entries
    }),
  )
}

function remapFullReadingKeys() {
  const passageIds = ['r-p-001', 'r-p-002', 'r-p-003']
  let offset = 0
  return Object.fromEntries(
    passageIds.flatMap((passageId) => {
      const keys = readingAnswerKeys[passageId] ?? {}
      const entries = Object.entries(keys).map(([id, key]) => [offset + Number(id), key] as const)
      offset += Object.keys(keys).length
      return entries
    }),
  )
}

function listeningId(scenarioIndex: number, variantIndex: number) {
  return `l-s-${String(scenarioIndex * listeningVariants.length + variantIndex + 1).padStart(3, '0')}`
}

function readingId(topicIndex: number, variantIndex: number) {
  return `r-p-${String(topicIndex * readingVariants.length + variantIndex + 1).padStart(3, '0')}`
}

function isIeltsAnswerCorrect(userAnswer: string, expectedAnswer: string) {
  const user = normalizeComparableAnswer(userAnswer)
  if (!user) return false

  return expectedAnswer
    .split(/\s*(?:\||\/)\s*/)
    .map(item => item.trim())
    .filter(Boolean)
    .some(alternative => answersMatch(user, normalizeComparableAnswer(alternative)))
}

function normalizeComparableAnswer(answer: string) {
  const normalized = answer
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[']/g, '')
    .replace(/[-_]/g, ' ')
    .replace(/[.,;:!?()[\]{}"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return numberWords.get(normalized) ?? normalized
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

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
