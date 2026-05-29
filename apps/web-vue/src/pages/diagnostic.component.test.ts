// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DiagnosticPage from './diagnostic.vue'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'
import { getDailyContentBundle } from '@/services/contentLibrary'
import { getListeningAnswerKey, getReadingAnswerKey } from '@/services/objectiveAnswerKeys.local'
import { getListeningPlaybackScript } from '@/services/listeningPlayback.local'
import { todayIso } from '@/services/privateStudyPlan'

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

function mountDiagnosticPage() {
  setActivePinia(createPinia())
  return mount(DiagnosticPage)
}

function stubAudioElement() {
  let instance: MockAudioElement | null = null
  const play = vi.fn().mockResolvedValue(undefined)
  const pause = vi.fn()
  const load = vi.fn()
  class MockAudioElement extends EventTarget {
    currentTime = 0
    duration = 120
    playbackRate = 1
    src: string

    constructor(src: string) {
      super()
      this.src = src
      instance = this
    }

    play = play
    pause = pause
    load = load
    removeAttribute(name: string) {
      if (name === 'src') this.src = ''
    }
  }
  vi.stubGlobal('Audio', MockAudioElement)
  return {
    play,
    pause,
    load,
    get instance() {
      return instance
    },
  }
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('diagnostic listening flow', () => {
  it('plays listening audio and hides answer-bearing material before scoring', async () => {
    const dailyContent = getDailyContentBundle(todayIso())
    const firstAnswer = getListeningAnswerKey(dailyContent.listening.id, dailyContent.listening.questions[0].id)?.correctAnswer
    const transcriptOpening = getListeningPlaybackScript(dailyContent.listening.id).split('\n')[0]
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('开始播放')
    expect(wrapper.text()).not.toContain('查看本地听力文本')
    expect(wrapper.text()).not.toContain(transcriptOpening)
    expect(wrapper.text()).not.toContain(`-> ${firstAnswer}`)
    dailyContent.listening.questions.forEach((question) => {
      const answerKey = getListeningAnswerKey(dailyContent.listening.id, question.id)
      if (answerKey?.synonymNote) expect(wrapper.text()).not.toContain(answerKey.synonymNote)
    })
    expect(wrapper.findComponent(AudioPlayer).props('canFinish')).toBe(false)
  })

  it('does not mark listening complete when the browser speech engine never starts', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('Audio', undefined)
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ name: 'Microsoft Aria Online (Natural)', lang: 'en-US' }],
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn(),
      speaking: false,
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      text: string
      lang = ''
      rate = 1
      pitch = 1
      volume = 1
      voice: SpeechSynthesisVoice | null = null
      onstart: (() => void) | null = null
      onend: (() => void) | null = null
      onerror: (() => void) | null = null

      constructor(text: string) {
        this.text = text
      }
    })

    const wrapper = mountDiagnosticPage()
    await wrapper.get('button').trigger('click')
    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await flushPromises()
    await vi.advanceTimersByTimeAsync(3600)
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('浏览器没有真正开始发声')
    expect(wrapper.findComponent(AudioPlayer).props('hasPlayed')).toBe(false)
  })

  it('does not mark listening complete when speech synthesis reports speaking without a start event', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('Audio', undefined)
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ name: 'Microsoft Aria Online (Natural)', lang: 'en-US' }],
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn(),
      speaking: true,
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      text: string
      lang = ''
      rate = 1
      pitch = 1
      volume = 1
      voice: SpeechSynthesisVoice | null = null
      onstart: (() => void) | null = null
      onend: (() => void) | null = null
      onerror: (() => void) | null = null

      constructor(text: string) {
        this.text = text
      }
    })

    const wrapper = mountDiagnosticPage()
    await wrapper.get('button').trigger('click')
    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await flushPromises()
    await vi.advanceTimersByTimeAsync(3600)
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('浏览器没有真正开始发声')
    expect(wrapper.findComponent(AudioPlayer).props('hasPlayed')).toBe(false)
  })

  it('does not mark listening complete when speech starts but never reaches the end', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('Audio', undefined)
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ name: 'Microsoft Aria Online (Natural)', lang: 'en-US' }],
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn((utterance: SpeechSynthesisUtterance) => {
        utterance.onstart?.(new Event('start') as SpeechSynthesisEvent)
      }),
      speaking: true,
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      text: string
      lang = ''
      rate = 1
      pitch = 1
      volume = 1
      voice: SpeechSynthesisVoice | null = null
      onstart: ((event: SpeechSynthesisEvent) => void) | null = null
      onend: (() => void) | null = null
      onerror: (() => void) | null = null

      constructor(text: string) {
        this.text = text
      }
    })

    const wrapper = mountDiagnosticPage()
    await wrapper.get('button').trigger('click')
    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await vi.dynamicImportSettled()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(130000)
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('朗读没有完整结束')
    expect(wrapper.findComponent(AudioPlayer).props('hasPlayed')).toBe(false)
  })

  it('uses packaged diagnostic MP3 playback without requiring browser speech synthesis', async () => {
    const audio = stubAudioElement()
    vi.stubGlobal('speechSynthesis', undefined)
    vi.stubGlobal('SpeechSynthesisUtterance', undefined)
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await flushPromises()
    await wrapper.vm.$nextTick()

    expect(audio.play).toHaveBeenCalled()
    expect(audio.instance?.src).toBe(getDailyContentBundle(todayIso()).listening.audioUrl)
    expect(audio.instance?.playbackRate).toBeLessThan(1)
    expect(wrapper.findComponent(AudioPlayer).props('isPlaying')).toBe(true)
    expect(wrapper.text()).not.toContain('当前浏览器没有可用的英文朗读引擎')
  })

  it('does not time out diagnostic MP3 playback before its loaded metadata duration', async () => {
    vi.useFakeTimers()
    const audio = stubAudioElement()
    vi.stubGlobal('speechSynthesis', undefined)
    vi.stubGlobal('SpeechSynthesisUtterance', undefined)
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await flushPromises()
    audio.instance?.dispatchEvent(new Event('loadedmetadata'))
    await vi.advanceTimersByTimeAsync(61000)
    await wrapper.vm.$nextTick()

    expect(wrapper.findComponent(AudioPlayer).props('isPlaying')).toBe(true)
    expect(wrapper.findComponent(AudioPlayer).props('hasPlayed')).toBe(false)
    expect(wrapper.text()).not.toContain('听力音频播放超时')
  })

  it('hides reading synonym answer cues before scoring', async () => {
    const dailyContent = getDailyContentBundle(todayIso())
    const firstQuestionWithSynonym = dailyContent.reading.questions.find(question =>
      (getReadingAnswerKey(dailyContent.reading.id, question.id)?.synonyms.length ?? 0) > 0
    )
    const firstSynonym = firstQuestionWithSynonym
      ? getReadingAnswerKey(dailyContent.reading.id, firstQuestionWithSynonym.id)?.synonyms[0]
      : undefined
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    await wrapper.findAll('.diagnostic-step')[1].trigger('click')
    await wrapper.vm.$nextTick()

    expect(firstSynonym).toBeDefined()
    expect(wrapper.text()).not.toContain(`${firstSynonym?.original} → ${firstSynonym?.replacement}`)
  })

  it('does not allow generating results before the listening audio has completed', async () => {
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    await wrapper.findAll('.diagnostic-step')[3].trigger('click')
    await wrapper.vm.$nextTick()

    const finishButton = wrapper.find('.diagnostic-actions button:last-child')
    expect(finishButton.attributes('disabled')).toBeDefined()
  })

  it('does not allow generating four-skill results from listening evidence alone', async () => {
    const wrapper = mountDiagnosticPage()

    await wrapper.get('button').trigger('click')
    ;(wrapper.vm as unknown as { diagnosticListeningHasPlayed: boolean }).diagnosticListeningHasPlayed = true
    await wrapper.findAll('.diagnostic-step')[3].trigger('click')
    await wrapper.vm.$nextTick()

    const finishButton = wrapper.find('.diagnostic-actions button:last-child')
    expect(finishButton.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Reading')
    expect(wrapper.text()).toContain('Writing')
    expect(wrapper.text()).toContain('Speaking')
  })
})
