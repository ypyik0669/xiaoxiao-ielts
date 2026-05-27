import { describe, expect, it } from 'vitest'
import aiHealthSource from '../../../../supabase/functions/ai-health/index.ts?raw'
import scoreSpeakingSource from '../../../../supabase/functions/score-speaking/index.ts?raw'
import scoreWritingSource from '../../../../supabase/functions/score-writing/index.ts?raw'

describe('AI provider defaults', () => {
  it('routes writing through DeepSeek first and keeps Gemini Flash as fallback', () => {
    expect(scoreWritingSource).toContain("const primaryProvider: AiProvider = 'deepseek'")
    expect(scoreWritingSource).toContain("const providers: AiProvider[] = ['deepseek', 'gemini']")
    expect(scoreWritingSource).toContain("Deno.env.get('DEEPSEEK_MODEL') || 'deepseek-v4-pro'")
    expect(scoreWritingSource).toContain("Deno.env.get('WRITING_GEMINI_FALLBACK_MODEL')")
    expect(scoreWritingSource).toContain("Deno.env.get('GEMINI_MODEL')")
    expect(scoreWritingSource).toContain("|| 'gemini-3.5-flash'")
    expect(scoreWritingSource).toContain("'Gemini 3.5 Flash'")
    expect(scoreWritingSource).not.toContain('gemini-3.1-pro-preview')
  })

  it('uses Gemini 3.5 Flash for native audio scoring and health checks', () => {
    expect(scoreSpeakingSource).toContain("Deno.env.get('SPEAKING_GEMINI_MODEL')")
    expect(scoreSpeakingSource).toContain("Deno.env.get('GEMINI_MODEL')")
    expect(aiHealthSource).toContain("Deno.env.get('GEMINI_HEALTH_MODEL')")
    expect(aiHealthSource).toContain("Deno.env.get('SPEAKING_GEMINI_MODEL')")
    expect(scoreSpeakingSource).not.toContain('gemini-3.1-pro-preview')
    expect(aiHealthSource).not.toContain('gemini-3.1-pro-preview')
  })

  it('calibrates AI scores with IELTS examiner rubric rules before returning them', () => {
    expect(scoreWritingSource).toContain('buildWritingExaminerInstructions')
    expect(scoreWritingSource).toContain('calibrateWritingScore')
    expect(scoreWritingSource).toContain('parseRubric(text, payload)')
    expect(scoreWritingSource).toContain('limitingFeatures')
    expect(scoreSpeakingSource).toContain('buildSpeakingExaminerInstructions')
    expect(scoreSpeakingSource).toContain('calibrateSpeakingScore')
    expect(scoreSpeakingSource).toContain('parseResult(text, payload)')
    expect(scoreSpeakingSource).toContain('scoreRange')
  })

  it('asks writing AI to compare draft2 against draft1 when a previous draft is provided', () => {
    expect(scoreWritingSource).toContain('previousDraft')
    expect(scoreWritingSource).toContain('revisionComparison')
    expect(scoreWritingSource).toContain('FIRST DRAFT')
    expect(scoreWritingSource).toContain('SECOND DRAFT')
  })
})
