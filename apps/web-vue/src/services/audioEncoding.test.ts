import { describe, expect, it } from 'vitest'
import { blobToBase64, encodeMonoPcm16Wav } from './audioEncoding'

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

  it('encodes pcm samples as little-endian signed 16-bit values', () => {
    const wav = encodeMonoPcm16Wav(new Float32Array([-1, 0, 1]), 16000)
    const view = new DataView(wav)

    expect(view.getInt16(44, true)).toBe(-32768)
    expect(view.getInt16(46, true)).toBe(0)
    expect(view.getInt16(48, true)).toBe(32767)
  })

  it('clips samples outside the supported pcm range', () => {
    const wav = encodeMonoPcm16Wav(new Float32Array([-2, 2]), 16000)
    const view = new DataView(wav)

    expect(view.getInt16(44, true)).toBe(-32768)
    expect(view.getInt16(46, true)).toBe(32767)
  })
})

describe('blobToBase64', () => {
  it('encodes arbitrary binary blobs in chunks', async () => {
    const blob = new Blob([new Uint8Array([0, 1, 2, 253, 254, 255])])

    await expect(blobToBase64(blob)).resolves.toBe('AAEC/f7/')
  })
})
