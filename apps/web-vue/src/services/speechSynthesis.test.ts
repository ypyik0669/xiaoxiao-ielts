import { describe, expect, it } from 'vitest'
import {
  describeProfessionalEnglishVoiceStatus,
  createProfessionalListeningUtterances,
  estimateProfessionalListeningDuration,
  pickPreferredEnglishVoice,
  preloadEnglishVoices,
  prepareProfessionalListeningSegments,
} from './speechSynthesis'

function voice(name: string, lang: string) {
  return { name, lang } as SpeechSynthesisVoice
}

describe('speech synthesis voice selection', () => {
  it('prefers natural professional English voices over generic defaults', () => {
    const selected = pickPreferredEnglishVoice([
      voice('Microsoft David Desktop', 'en-US'),
      voice('Microsoft Aria Online (Natural)', 'en-US'),
      voice('Google Deutsch', 'de-DE'),
    ])

    expect(selected?.name).toBe('Microsoft Aria Online (Natural)')
  })

  it('reports whether the current English voice is professional enough', () => {
    const status = describeProfessionalEnglishVoiceStatus([
      voice('Microsoft David Desktop', 'en-US'),
      voice('Microsoft Libby Online (Natural)', 'en-GB'),
    ])

    expect(status.quality).toBe('professional')
    expect(status.voiceName).toBe('Microsoft Libby Online (Natural)')
    expect(status.description).toContain('专业英文语音')
  })

  it('warns when only basic system English voices are available', () => {
    const status = describeProfessionalEnglishVoiceStatus([
      voice('Microsoft David Desktop', 'en-US'),
    ])

    expect(status.quality).toBe('basic')
    expect(status.description).toContain('基础系统英文语音')
  })

  it('falls back to any English voice when natural voices are unavailable', () => {
    const selected = pickPreferredEnglishVoice([
      voice('Chinese Voice', 'zh-CN'),
      voice('Google UK English Female', 'en-GB'),
    ])

    expect(selected?.name).toBe('Google UK English Female')
  })

  it('does not build listening utterances when no English voice is available', () => {
    const synth = {
      getVoices: () => [],
    } as unknown as SpeechSynthesis

    expect(createProfessionalListeningUtterances('Speaker: Test audio.', synth)).toEqual([])
  })

  it('turns IELTS listening transcripts into clean spoken segments', () => {
    const segments = prepareProfessionalListeningSegments(`Resident: I saw two dates online.
Officer: The session now takes place on 18 June.
Resident: Thanks.`)

    expect(segments).toEqual([
      'I saw two dates online.',
      'The session now takes place on 18 June.',
      'Thanks.',
    ])
    expect(estimateProfessionalListeningDuration(segments.join('\n'))).toBeGreaterThanOrEqual(20)
  })

  it('does not require the speech engine to expose voice change events', () => {
    let getVoicesCalls = 0
    const synth = {
      getVoices() {
        getVoicesCalls += 1
        return []
      },
    } as unknown as SpeechSynthesis

    expect(() => preloadEnglishVoices(synth)).not.toThrow()
    expect(getVoicesCalls).toBe(1)
  })
})
