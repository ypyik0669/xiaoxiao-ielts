import { describe, expect, it, vi } from 'vitest'
import { createMediaRecorder, selectSupportedAudioMimeType } from './mediaRecorder'

describe('media recorder compatibility helpers', () => {
  it('selects the first browser-supported audio MIME type', () => {
    vi.stubGlobal('MediaRecorder', {
      isTypeSupported: (type: string) => type === 'audio/mp4',
    })

    expect(selectSupportedAudioMimeType()).toBe('audio/mp4')

    vi.unstubAllGlobals()
  })

  it('falls back to the browser default when support detection is unavailable', () => {
    vi.stubGlobal('MediaRecorder', {})

    expect(selectSupportedAudioMimeType()).toBe('')

    vi.unstubAllGlobals()
  })

  it('passes a supported MIME type when creating the recorder', () => {
    const stream = {} as MediaStream
    const recorderSpy = vi.fn()
    vi.stubGlobal('MediaRecorder', Object.assign(recorderSpy, {
      isTypeSupported: (type: string) => type === 'audio/webm;codecs=opus',
    }))

    createMediaRecorder(stream)

    expect(recorderSpy).toHaveBeenCalledWith(stream, { mimeType: 'audio/webm;codecs=opus' })

    vi.unstubAllGlobals()
  })
})
