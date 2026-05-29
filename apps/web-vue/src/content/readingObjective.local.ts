export interface ReadingAnswerKey {
  correctAnswer: string
  synonyms: { original: string; replacement: string }[]
}

interface ReadingTopic {
  field: string
  benefit: string
  limitation: string
  disagreement: string
  implication: string
}

const topics: ReadingTopic[] = [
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

const variants = [
  { months: 4, sample: 36, location: 'inner-city districts', outcome: 'attendance rose steadily', caveat: 'results were strongest where managers adjusted opening times' },
  { months: 5, sample: 42, location: 'suburban neighbourhoods', outcome: 'complaints fell after signs were redesigned', caveat: 'the effect weakened when volunteers were unavailable' },
  { months: 6, sample: 58, location: 'coastal towns', outcome: 'participation increased among first-time users', caveat: 'seasonal tourism made some figures harder to interpret' },
  { months: 7, sample: 64, location: 'university precincts', outcome: 'users reported greater confidence', caveat: 'the study did not measure long-term costs' },
  { months: 8, sample: 71, location: 'mixed-income areas', outcome: 'small behaviour changes appeared before measurable savings', caveat: 'researchers could not separate design effects from local publicity' },
  { months: 9, sample: 88, location: 'rapidly growing suburbs', outcome: 'staff reported fewer repeated questions', caveat: 'the sample included more regular users than occasional visitors' },
]

export const readingAnswerKeys: Record<string, Record<number, ReadingAnswerKey>> = Object.fromEntries(
  topics.flatMap((topic, topicIndex) =>
    variants.map((variant, variantIndex) => {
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

function readingId(topicIndex: number, variantIndex: number) {
  return `r-p-${String(topicIndex * variants.length + variantIndex + 1).padStart(3, '0')}`
}
