import { describe, expect, it } from 'vitest'
import { getSpeakingScoringStage, getWritingScoringStage } from './aiProgress'

describe('AI scoring progress labels', () => {
  it('describes each writing scoring phase', () => {
    expect(getWritingScoringStage(0)).toContain('读取题目')
    expect(getWritingScoringStage(5)).toContain('四项标准')
    expect(getWritingScoringStage(10)).toContain('Gemini')
    expect(getWritingScoringStage(18)).toContain('整理')
  })

  it('describes each speaking scoring phase', () => {
    expect(getSpeakingScoringStage(0)).toContain('上传录音')
    expect(getSpeakingScoringStage(5)).toContain('转写')
    expect(getSpeakingScoringStage(12)).toContain('四项标准')
    expect(getSpeakingScoringStage(20)).toContain('整理')
  })
})
