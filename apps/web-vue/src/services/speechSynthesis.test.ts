import { describe, expect, it } from 'vitest'
import { pickPreferredEnglishVoice } from './speechSynthesis'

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

  it('falls back to any English voice when natural voices are unavailable', () => {
    const selected = pickPreferredEnglishVoice([
      voice('Chinese Voice', 'zh-CN'),
      voice('Google UK English Female', 'en-GB'),
    ])

    expect(selected?.name).toBe('Google UK English Female')
  })
})
