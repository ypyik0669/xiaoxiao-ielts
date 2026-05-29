// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ListeningPage from './listening.vue'
import { useListeningStore } from '@/stores/listening'
import { useMockExamStore } from '@/stores/mockExam'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'

const routerPush = vi.hoisted(() => vi.fn())

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}))

function mountListeningPage() {
  setActivePinia(createPinia())
  localStorage.clear()
  routerPush.mockClear()
  return mount(ListeningPage)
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

describe('listening page mode setup', () => {
  beforeEach(() => {
    routerPush.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('can start a full mock listening session from the mode dialog', async () => {
    const wrapper = mountListeningPage()

    await wrapper.get('header .btn-secondary').trigger('click')
    await wrapper.findAll('.mode-tabs button')[1].trigger('click')
    await wrapper.find('.mode-actions .btn').trigger('click')

    expect(wrapper.text()).toContain('模拟考试 · Full Listening')
    expect(wrapper.text()).toContain('40 total in session')
  })

  it('shows a 40-question answer sheet in full mock listening mode', async () => {
    const wrapper = mountListeningPage()
    const mock = useMockExamStore()
    const store = useListeningStore()

    mock.startMock()
    store.finishPlaying()
    await wrapper.vm.$nextTick()

    expect(wrapper.findAll('header button').map(button => button.text())).not.toContain('选择模式')
    expect(wrapper.text()).toContain('40 unanswered')
    expect(wrapper.findAll('.question-grid .question-dot')).toHaveLength(40)
    expect(wrapper.text()).toContain('40 total in session')
  })

  it('shows review submit flow even when listening answers are incomplete', async () => {
    const wrapper = mountListeningPage()
    const store = useListeningStore()

    store.finishPlaying()
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('听力答题卡')
    expect(wrapper.text()).toContain('10 unanswered')

    await wrapper.findAll('.sheet-actions .btn')[1].trigger('click')
    expect(wrapper.text()).toContain('还有 10 题未填写')
  })

  it('does not mark playback complete when no speech engine is available', async () => {
    vi.stubGlobal('Audio', undefined)
    vi.stubGlobal('speechSynthesis', undefined)
    vi.stubGlobal('SpeechSynthesisUtterance', undefined)
    const wrapper = mountListeningPage()
    const store = useListeningStore()
    store.section.questions[0].userAnswer = 'already typed'

    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await vi.dynamicImportSettled()
    await flushPromises()
    await wrapper.vm.$nextTick()

    expect(store.hasPlayed).toBe(false)
    expect(store.phase).toBe('prep')
    expect(store.section.questions[0].userAnswer).toBe('already typed')
    expect(wrapper.text()).toContain('当前浏览器没有可用的英文朗读引擎')
  })

  it('does not mark playback complete when the speech engine never confirms audio started', async () => {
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
    const wrapper = mountListeningPage()
    const store = useListeningStore()

    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await vi.dynamicImportSettled()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(3600)
    await wrapper.vm.$nextTick()

    expect(store.hasPlayed).toBe(false)
    expect(store.phase).toBe('prep')
    expect(wrapper.text()).toContain('浏览器没有真正开始发声')
  })

  it('does not mark playback complete when speech starts but never ends', async () => {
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
    const wrapper = mountListeningPage()
    const store = useListeningStore()

    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await vi.dynamicImportSettled()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(130000)
    await wrapper.vm.$nextTick()

    expect(store.hasPlayed).toBe(false)
    expect(store.phase).toBe('prep')
    expect(wrapper.text()).toContain('朗读没有完整结束')
  })

  it('returns to the mock exam shell after submitting the full listening module', async () => {
    const wrapper = mountListeningPage()
    const mock = useMockExamStore()
    const store = useListeningStore()

    mock.startMock()
    store.finishPlaying()
    store.submitAnswers()
    await wrapper.vm.$nextTick()

    for (let index = 0; index < 3; index += 1) {
      const advanceButton = wrapper.findAll('button').find(button => button.text() === '完成当前 Part，进入下一 Part')
      expect(advanceButton).toBeDefined()
      await advanceButton!.trigger('click')
      store.finishPlaying()
      store.submitAnswers()
      await wrapper.vm.$nextTick()
    }

    const completeButton = wrapper.findAll('button').find(button => button.text() === '完成听力，返回模考')
    expect(completeButton).toBeDefined()
    await completeButton!.trigger('click')

    expect(mock.currentModule.key).toBe('R')
    expect(mock.moduleStatuses.L).toBe('completed')
    expect(routerPush).toHaveBeenCalledWith('/mock-tests')
  })

  it('uses packaged MP3 playback when an audio URL is available', async () => {
    const audio = stubAudioElement()
    vi.stubGlobal('speechSynthesis', undefined)
    vi.stubGlobal('SpeechSynthesisUtterance', undefined)
    const wrapper = mountListeningPage()
    const store = useListeningStore()

    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await flushPromises()
    await wrapper.vm.$nextTick()

    expect(audio.play).toHaveBeenCalled()
    expect(store.phase).toBe('playing')
    expect(store.isPlaying).toBe(true)
    expect(audio.instance?.src).toBe(store.section.audioUrl)
    expect(audio.instance?.playbackRate).toBeLessThan(1)
    expect(wrapper.text()).not.toContain('当前浏览器没有可用的英文朗读引擎')
  })

  it('does not time out packaged MP3 playback before its loaded metadata duration', async () => {
    vi.useFakeTimers()
    const audio = stubAudioElement()
    vi.stubGlobal('speechSynthesis', undefined)
    vi.stubGlobal('SpeechSynthesisUtterance', undefined)
    const wrapper = mountListeningPage()
    const store = useListeningStore()

    wrapper.findComponent(AudioPlayer).vm.$emit('play')
    await flushPromises()
    audio.instance?.dispatchEvent(new Event('loadedmetadata'))
    await vi.advanceTimersByTimeAsync(61000)
    await wrapper.vm.$nextTick()

    expect(store.phase).toBe('playing')
    expect(store.hasPlayed).toBe(false)
    expect(wrapper.text()).not.toContain('听力音频播放超时')
  })
})
