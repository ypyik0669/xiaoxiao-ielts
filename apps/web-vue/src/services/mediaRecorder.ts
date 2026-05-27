const AUDIO_MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/ogg;codecs=opus',
]

export function selectSupportedAudioMimeType() {
  if (!globalThis.MediaRecorder || typeof MediaRecorder.isTypeSupported !== 'function') return ''
  return AUDIO_MIME_CANDIDATES.find(type => MediaRecorder.isTypeSupported(type)) ?? ''
}

export function createMediaRecorder(stream: MediaStream) {
  const mimeType = selectSupportedAudioMimeType()
  return mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
}
