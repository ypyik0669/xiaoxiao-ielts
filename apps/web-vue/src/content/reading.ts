import type { ReadingPassage, ReadingQuestion } from '@/stores/reading'

const FILL = '填空' as const
const TRUE_FALSE = '判断' as const
const MATCH = '匹配' as const
const CHOICE = '选择' as const

interface ReadingTopic {
  slug: string
  title: string
  field: string
  method: string
  benefit: string
  limitation: string
  disagreement: string
  implication: string
}

const topics: ReadingTopic[] = [
  {
    slug: 'night-markets',
    title: 'The Changing Role of Night Markets',
    field: 'urban economics',
    method: 'interviews with stallholders and pedestrian counts at three time periods',
    benefit: 'they create low-risk opportunities for small food businesses',
    limitation: 'noise complaints can rise when markets expand into residential streets',
    disagreement: 'whether strict design rules protect local character or make stalls look artificial',
    implication: 'cities should treat night markets as managed public spaces rather than temporary entertainment',
  },
  {
    slug: 'library-heat-refuges',
    title: 'Libraries as Heat Refuges',
    field: 'public health planning',
    method: 'temperature logging, visitor surveys, and analysis of local transport routes',
    benefit: 'libraries already have trusted staff and indoor seating',
    limitation: 'opening hours do not always match the hottest part of the day',
    disagreement: 'whether cooling services should be advertised broadly or targeted at vulnerable residents',
    implication: 'climate adaptation can use familiar civic buildings before expensive new facilities are built',
  },
  {
    slug: 'micro-forests',
    title: 'Micro-forests in Dense Neighbourhoods',
    field: 'urban ecology',
    method: 'soil sampling, shade measurements, and volunteer maintenance records',
    benefit: 'small plots can cool pavements and attract insects within a few seasons',
    limitation: 'young trees need regular watering before their roots are established',
    disagreement: 'whether tiny forests should prioritise native species or hardy mixed planting',
    implication: 'success depends less on planting day publicity than on several years of maintenance',
  },
  {
    slug: 'quiet-carriages',
    title: 'Quiet Carriages and Commuter Behaviour',
    field: 'transport psychology',
    method: 'on-board observation and anonymous passenger diaries',
    benefit: 'clear expectations reduce conflict between passengers',
    limitation: 'rules are difficult to enforce during crowded peak services',
    disagreement: 'whether polite reminders work better than formal penalties',
    implication: 'designing travel etiquette requires social cues as well as written rules',
  },
  {
    slug: 'food-labels',
    title: 'How People Read Food Labels',
    field: 'consumer decision-making',
    method: 'eye-tracking tasks followed by short shopping simulations',
    benefit: 'simple front-of-pack labels help rushed shoppers compare products',
    limitation: 'some consumers ignore labels when buying familiar brands',
    disagreement: 'whether colour-coded warnings encourage healthier choices or oversimplify nutrition',
    implication: 'label design should support quick decisions without hiding detailed information',
  },
  {
    slug: 'remote-internships',
    title: 'Remote Internships After the Pandemic',
    field: 'workplace education',
    method: 'weekly learning logs and supervisor interviews',
    benefit: 'remote placements widen access for students who cannot relocate',
    limitation: 'informal learning is weaker when interns rarely observe office routines',
    disagreement: 'whether virtual internships should copy office schedules or use shorter project sprints',
    implication: 'good remote placements need deliberate mentoring rather than constant video meetings',
  },
  {
    slug: 'rain-gardens',
    title: 'Rain Gardens on School Grounds',
    field: 'environmental design',
    method: 'run-off measurements and classroom observation before and after installation',
    benefit: 'students can see how planted areas slow storm water',
    limitation: 'maintenance is often forgotten during exam periods and holidays',
    disagreement: 'whether schools should choose low-maintenance designs or involve pupils in regular care',
    implication: 'education and infrastructure goals are strongest when maintenance becomes part of learning',
  },
  {
    slug: 'community-translation',
    title: 'Community Translation in Health Clinics',
    field: 'health communication',
    method: 'appointment recordings, translated leaflet reviews, and patient interviews',
    benefit: 'trained community translators can explain local idioms and practical instructions',
    limitation: 'confidentiality becomes harder when interpreters know patients socially',
    disagreement: 'whether clinics should rely on local bilingual workers or remote professional services',
    implication: 'language access requires both linguistic accuracy and patient trust',
  },
]

const variants = [
  { months: 4, sample: 36, location: 'inner-city districts', outcome: 'attendance rose steadily', caveat: 'results were strongest where managers adjusted opening times' },
  { months: 5, sample: 42, location: 'suburban neighbourhoods', outcome: 'complaints fell after signs were redesigned', caveat: 'the effect weakened when volunteers were unavailable' },
  { months: 6, sample: 58, location: 'coastal towns', outcome: 'participation increased among first-time users', caveat: 'seasonal tourism made some figures harder to interpret' },
  { months: 7, sample: 64, location: 'university precincts', outcome: 'users reported greater confidence', caveat: 'the study did not measure long-term costs' },
  { months: 8, sample: 71, location: 'mixed-income areas', outcome: 'small behaviour changes appeared before measurable savings', caveat: 'researchers could not separate design effects from local publicity' },
  { months: 9, sample: 88, location: 'rapidly growing suburbs', outcome: 'staff reported fewer repeated questions', caveat: 'the sample included more regular users than occasional visitors' },
]

export const readingPassages: ReadingPassage[] = topics.flatMap((topic, topicIndex) =>
  variants.map((variant, variantIndex) => {
    const idNumber = topicIndex * variants.length + variantIndex + 1
    const content = buildPassage(topic, variant)
    const passagePart = ((variantIndex % 3) + 1) as 1 | 2 | 3

    return {
      id: `r-p-${String(idNumber).padStart(3, '0')}`,
      title: `${topic.title}: ${titleCase(variant.location)}`,
      wordCount: countWords(content),
      content,
      questions: [
        {
          id: 1,
          type: FILL,
          question: `The passage describes a study in the field of ______.`,
          userAnswer: '',
          paragraphRef: 1,
        },
        {
          id: 2,
          type: FILL,
          question: 'Researchers followed the project for ______ months.',
          userAnswer: '',
          paragraphRef: 2,
        },
        {
          id: 3,
          type: TRUE_FALSE,
          question: 'All researchers agreed about the best policy response. (True/False/Not Given)',
          userAnswer: '',
          paragraphRef: 4,
        },
        {
          id: 4,
          type: MATCH,
          question: 'Which paragraph explains a practical weakness of the approach?',
          userAnswer: '',
          paragraphRef: 3,
        },
        {
          id: 5,
          type: CHOICE,
          question: 'What is the main purpose of the final paragraph? A) to reject the study method B) to draw a cautious practical lesson C) to introduce an unrelated example',
          userAnswer: '',
          paragraphRef: 5,
        },
        {
          id: 6,
          type: FILL,
          question: 'The local change was studied in ______.',
          userAnswer: '',
          paragraphRef: 1,
        },
        {
          id: 7,
          type: FILL,
          question: 'The study involved ______ participants.',
          userAnswer: '',
          paragraphRef: 2,
        },
        {
          id: 8,
          type: FILL,
          question: 'Early findings showed that ______.',
          userAnswer: '',
          paragraphRef: 2,
        },
        {
          id: 9,
          type: CHOICE,
          question: `Which statement describes the clearest advantage? A) ${topic.benefit} B) the project required no planning C) all residents changed behaviour immediately`,
          userAnswer: '',
          paragraphRef: 3,
        },
        {
          id: 10,
          type: MATCH,
          question: 'Which paragraph compares different policy positions?',
          userAnswer: '',
          paragraphRef: 4,
        },
        {
          id: 11,
          type: FILL,
          question: 'The disagreement centred on ______.',
          userAnswer: '',
          paragraphRef: 4,
        },
        {
          id: 12,
          type: FILL,
          question: 'The caveat was that ______.',
          userAnswer: '',
          paragraphRef: 5,
        },
        {
          id: 13,
          type: TRUE_FALSE,
          question: 'The final paragraph says local experiments should be revised before wider claims are made. (True/False/Not Given)',
          userAnswer: '',
          paragraphRef: 5,
        },
        ...(passagePart === 3 ? [{
          id: 14,
          type: CHOICE,
          question: 'Who warned that too much control could remove local flexibility? A) another group of researchers B) all participants C) local managers',
          userAnswer: '',
          paragraphRef: 4,
        }] : []),
      ],
    }
  }),
)

function buildPassage(topic: ReadingTopic, variant: typeof variants[number]) {
  return `1. ${topic.title} has become a useful case study in ${topic.field} because it sits between everyday experience and formal policy. In ${variant.location}, researchers wanted to know whether a modest local change could alter public behaviour without requiring a large new institution. The subject attracted attention partly because it was visible to residents, but also because it raised questions about cost, responsibility, and who benefits when public services are redesigned.

2. The team followed the project for ${variant.months} months and worked with ${variant.sample} participants. Their method combined ${topic.method}, so the researchers could compare what people said with what they actually did. Early findings were cautious rather than dramatic: ${variant.outcome}. This mattered because small shifts, repeated over time, may be more realistic than campaigns that depend on a sudden change in attitude.

3. The clearest advantage was that ${topic.benefit}. However, the research also identified a limitation: ${topic.limitation}. This weakness did not make the project unsuccessful, but it showed that good intentions are not enough. A design that appears efficient on paper can fail if the daily work of staffing, maintenance, communication, or enforcement is not planned in detail.

4. Researchers also disagreed about the most suitable policy response. One group argued that officials should set firm standards from the beginning, while another group warned that too much control could remove the local flexibility that made the project attractive. In this case, the disagreement centred on ${topic.disagreement}. The debate was useful because it prevented the findings from being treated as a simple success story.

5. The main lesson is therefore practical rather than promotional: ${topic.implication}. The study offers evidence that local experiments can work, but it also contains an important caveat: ${variant.caveat}. Decision-makers should test ideas at a manageable scale, collect evidence from different users, and revise the scheme before claiming that it can be copied elsewhere.`
}

function countWords(value: string) {
  return value.trim().split(/\s+/).length
}

function titleCase(value: string) {
  return value.replace(/\b\w/g, char => char.toUpperCase())
}
