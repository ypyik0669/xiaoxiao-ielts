import { describe, expect, it } from 'vitest'
import { encodeMonoPcm16Wav } from './audioEncoding'

describe('encodeMonoPcm16Wav', () => {
  it('creates a valid wav header for mono pcm audio', () => {
    const wav = encodeMonoPcm16Wav(new Float32Array([0, 0.5, -0.5]), 16000)
    const view = new DataView(wav)
    const bytes = new Uint8Array(wav)

    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('RIFF')
    expect(String.fromCharCode(...bytes.slice(8, 12))).toBe('WAVE')
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint32(24, true)).toBe(16000)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(6)
  })
})
