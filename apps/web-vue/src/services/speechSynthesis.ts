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

export function pickPreferredEnglishVoice(voices: SpeechSynthesisVoice[]) {
  const englishVoices = voices.filter(voice => /^en([-_]|$)/i.test(voice.lang))
  if (!englishVoices.length) return null

  return [...englishVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null
}

export function createProfessionalEnglishUtterance(text: string, synth = getSpeechSynthesis()) {
  if (typeof SpeechSynthesisUtterance === 'undefined') return null

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-GB'
  utterance.rate = 0.86
  utterance.pitch = 0.98
  utterance.volume = 1

  const voice = synth ? pickPreferredEnglishVoice(synth.getVoices()) : null
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang || utterance.lang
  }

  return utterance
}

export function preloadEnglishVoices(synth = getSpeechSynthesis()) {
  if (!synth) return
  synth.getVoices()
  if (hasRequestedVoicePreload) return

  hasRequestedVoicePreload = true
  synth.addEventListener('voiceschanged', () => {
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
