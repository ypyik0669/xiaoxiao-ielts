export function getMicrophoneErrorMessage(error: unknown) {
  const name = typeof error === 'object' && error && 'name' in error
    ? String((error as { name?: unknown }).name)
    : ''

  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return '麦克风权限被拒绝。请在浏览器地址栏允许麦克风后再试。'
  }

  if (name === 'NotFoundError') {
    return '没有检测到可用麦克风。请连接麦克风后再试。'
  }

  if (name === 'NotReadableError') {
    return '麦克风当前被其他程序占用。请关闭占用后再试。'
  }

  return '无法启用麦克风。请检查设备连接和浏览器权限后再试。'
}
