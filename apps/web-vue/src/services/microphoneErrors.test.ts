import { describe, expect, it } from 'vitest'
import { getMicrophoneErrorMessage } from './microphoneErrors'

describe('getMicrophoneErrorMessage', () => {
  it('explains how to recover when microphone permission is denied', () => {
    expect(getMicrophoneErrorMessage({ name: 'NotAllowedError' })).toBe(
      '麦克风权限被拒绝。请在浏览器地址栏允许麦克风后再试。'
    )
  })

  it('falls back to a clear generic message for unknown errors', () => {
    expect(getMicrophoneErrorMessage(new Error('boom'))).toBe(
      '无法启用麦克风。请检查设备连接和浏览器权限后再试。'
    )
  })
})
