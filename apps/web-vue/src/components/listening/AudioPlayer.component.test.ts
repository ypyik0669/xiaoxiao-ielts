// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AudioPlayer from './AudioPlayer.vue'

describe('AudioPlayer controls', () => {
  it('exposes pause and five-second seek controls while playback is active', async () => {
    const wrapper = mount(AudioPlayer, {
      props: {
        isPlaying: true,
        hasPlayed: false,
        hasStarted: true,
        currentTime: 18,
        totalTime: 120,
        canPause: true,
        canSeek: true,
      },
    })

    await wrapper.get('[data-testid="audio-seek-back"]').trigger('click')
    await wrapper.get('[data-testid="audio-pause"]').trigger('click')
    await wrapper.get('[data-testid="audio-seek-forward"]').trigger('click')

    expect(wrapper.emitted('seek')).toEqual([[-5], [5]])
    expect(wrapper.emitted('pause')).toHaveLength(1)
  })

  it('shows resume instead of start after playback has begun and paused', () => {
    const wrapper = mount(AudioPlayer, {
      props: {
        isPlaying: false,
        hasPlayed: false,
        hasStarted: true,
        currentTime: 18,
        totalTime: 120,
        canPause: true,
        canSeek: true,
      },
    })

    expect(wrapper.text()).toContain('继续播放')
  })
})
