const preferredVoiceMatchers = [
  /libby.*natural/i,
  /maisie.*natural/i,
  /aria.*natural/i,
  /jenny.*natural/i,
  /sonia.*natural/i,
  /ryan.*natural/i,
  /ava.*natural/i,
  /emma.*natural/i,
  /brian.*natural/i,
  /guy.*natural/i,
  /google uk english female/i,
  /google uk english male/i,
  /google us english/i,
  /microsoft libby/i,
  /microsoft maisie/i,
  /samantha/i,
  /daniel/i,
  /microsoft aria/i,
  /microsoft jenny/i,
  /microsoft sonia/i,
  /microsoft ryan/i,
]

let hasRequestedVoicePreload = false

export type ProfessionalVoiceQuality = 'professional' | 'basic' | 'missing'

export interface ProfessionalVoiceStatus {
  quality: ProfessionalVoiceQuality
  voiceName: string
  description: string
}

export function pickPreferredEnglishVoice(voices: SpeechSynthesisVoice[]) {
  const englishVoices = voices.filter(voice => /^en([-_]|$)/i.test(voice.lang))
  if (!englishVoices.length) return null

  return [...englishVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null
}

export function pickPreferredEnglishVoices(voices: SpeechSynthesisVoice[], count: number) {
  return voices
    .filter(voice => /^en([-_]|$)/i.test(voice.lang))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a))
    .slice(0, count)
}

export function describeProfessionalEnglishVoiceStatus(voices: SpeechSynthesisVoice[]): ProfessionalVoiceStatus {
  const selected = pickPreferredEnglishVoice(voices)
  if (!selected) {
    return {
      quality: 'missing',
      voiceName: '',
      description: '未检测到英文语音，请在 Chrome/Edge 或系统语音设置中启用英文语音。',
    }
  }

  const quality = isProfessionalEnglishVoice(selected) ? 'professional' : 'basic'
  return {
    quality,
    voiceName: selected.name,
    description: quality === 'professional'
      ? `专业英文语音：${selected.name}`
      : `基础系统英文语音：${selected.name}。建议安装 Microsoft/Google Natural English voice，听感会更接近正式口语材料。`,
  }
}

export function createProfessionalEnglishUtterance(text: string, synth = getSpeechSynthesis()) {
  if (typeof SpeechSynthesisUtterance === 'undefined') return null

  return buildProfessionalUtterance(text, synth ? pickPreferredEnglishVoice(synth.getVoices()) : null)
}

export function createProfessionalListeningUtterances(text: string, synth = getSpeechSynthesis()) {
  if (typeof SpeechSynthesisUtterance === 'undefined') return []

  const voices = synth ? pickPreferredEnglishVoices(synth.getVoices(), 2) : []
  if (!voices.length) return []
  return prepareProfessionalListeningSegments(text).map((segment, index) => {
    const voice = voices[index % Math.max(voices.length, 1)] ?? null
    const utterance = buildProfessionalUtterance(segment, voice)
    utterance.rate = 0.78
    utterance.pitch = index % 2 === 0 ? 0.97 : 1.02
    return utterance
  })
}

export function prepareProfessionalListeningSegments(text: string) {
  return text
    .split(/\n+/)
    .map(line => line.trim().replace(/^[A-Z][\w .'-]{0,36}:\s*/, '').trim())
    .filter(Boolean)
}

export function estimateProfessionalListeningDuration(text: string) {
  const segments = prepareProfessionalListeningSegments(text)
  const wordCount = segments.join(' ').split(/\s+/).filter(Boolean).length
  const pauseSeconds = Math.max(0, segments.length - 1) * 0.45
  return Math.max(20, Math.ceil(wordCount / 2.05 + pauseSeconds))
}

export function waitForEnglishVoices(synth = getSpeechSynthesis(), timeoutMs = 900) {
  if (!synth) return Promise.resolve<SpeechSynthesisVoice[]>([])

  const initialVoices = synth.getVoices()
  if (initialVoices.some(voice => /^en([-_]|$)/i.test(voice.lang))) {
    return Promise.resolve(initialVoices)
  }

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let settled = false
    let timeout: ReturnType<typeof setTimeout> | null = null

    const finish = () => {
      if (settled) return
      settled = true
      if (timeout) clearTimeout(timeout)
      synth.removeEventListener?.('voiceschanged', finish)
      resolve(synth.getVoices())
    }

    synth.addEventListener?.('voiceschanged', finish)
    timeout = setTimeout(finish, timeoutMs)
  })
}

export function preloadEnglishVoices(synth = getSpeechSynthesis()) {
  if (!synth) return
  synth.getVoices()
  if (hasRequestedVoicePreload) return

  hasRequestedVoicePreload = true
  synth.addEventListener?.('voiceschanged', () => {
    synth.getVoices()
  }, { once: true })
}

export function getSpeechSynthesis() {
  return typeof window === 'undefined' || !('speechSynthesis' in window)
    ? null
    : window.speechSynthesis
}

function scoreVoice(voice: SpeechSynthesisVoice) {
  const name = voice.name || ''
  const preferredIndex = preferredVoiceMatchers.findIndex(matcher => matcher.test(name))
  const preferredScore = preferredIndex >= 0 ? 100 - preferredIndex : 0
  const naturalScore = /natural|online/i.test(name) ? 20 : 0
  const localeScore = /^en-GB/i.test(voice.lang) ? 8 : /^en-US/i.test(voice.lang) ? 6 : 2

  return preferredScore + naturalScore + localeScore
}

function isProfessionalEnglishVoice(voice: SpeechSynthesisVoice) {
  return preferredVoiceMatchers.some(matcher => matcher.test(voice.name || '')) || /natural|online/i.test(voice.name || '')
}

function buildProfessionalUtterance(text: string, voice: SpeechSynthesisVoice | null) {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-GB'
  utterance.rate = 0.8
  utterance.pitch = 0.98
  utterance.volume = 1

  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang || utterance.lang
  }

  return utterance
}
