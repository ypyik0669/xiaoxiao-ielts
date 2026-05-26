import { describe, expect, it } from 'vitest'
import {
  calibrateSpeakingScore,
  calibrateWritingScore,
  detectWritingLimitingFeatures,
  IELTS_SCORING_RUBRIC_VERSION,
} from '../../../../supabase/functions/_shared/ieltsExaminer'

const strongWritingScores = { TR: 7, CC: 7, LR: 7, GRA: 7 }
const strongSpeakingScores = { FC: 7, LR: 7, GRA: 7, P: 7 }

describe('IELTS examiner calibration', () => {
  it('keeps a versioned rubric contract', () => {
    expect(IELTS_SCORING_RUBRIC_VERSION).toMatch(/^ielts-public-descriptors-/)
  })

  it('caps underlength Task 2 writing even when the model gives high criterion scores', () => {
    const essay = 'Some people think technology improves education. '.repeat(18)
    const calibration = calibrateWritingScore({
      taskType: 'task2',
      prompt: 'Some people think technology improves education. Discuss both views.',
      essay,
      criterionScores: strongWritingScores,
      evidenceCount: 3,
      requestedScore: 7,
    })

    expect(calibration.predictedScore).toBeLessThanOrEqual(5)
    expect(calibration.limitingFeatures.map((item) => item.code)).toContain('UNDER_WORD_COUNT')
    expect(calibration.bandRationale).toContain('UNDER_WORD_COUNT')
  })

  it('detects list-style writing as a limiting feature', () => {
    const features = detectWritingLimitingFeatures({
      taskType: 'task2',
      prompt: 'Discuss the advantages and disadvantages of online learning.',
      essay: [
        '- online learning is flexible',
        '- students can study anywhere',
        '- there are some distractions',
        '- teachers should support students',
      ].join('\n'),
    })

    expect(features.map((item) => item.code)).toContain('LIST_OR_NOTE_FORM')
    expect(features.find((item) => item.code === 'LIST_OR_NOTE_FORM')?.maxBand).toBe(5)
  })

  it('lowers confidence when evidence is too thin', () => {
    const calibration = calibrateWritingScore({
      taskType: 'task1',
      prompt: 'Summarise the chart.',
      essay: 'The chart shows changes over time. '.repeat(60),
      criterionScores: { TR: 6, CC: 6, LR: 6, GRA: 6 },
      evidenceCount: 1,
      requestedScore: 6,
    })

    expect(calibration.confidence).toBe('low')
    expect(calibration.scoreRange.low).toBeLessThan(calibration.scoreRange.high)
  })

  it('caps very short speaking responses even when model criteria are high', () => {
    const calibration = calibrateSpeakingScore({
      durationSec: 12,
      criterionScores: strongSpeakingScores,
      evidenceCount: 3,
      requestedScore: 7,
    })

    expect(calibration.predictedScore).toBeLessThanOrEqual(4.5)
    expect(calibration.limitingFeatures.map((item) => item.code)).toContain('VERY_SHORT_RESPONSE')
  })
})
