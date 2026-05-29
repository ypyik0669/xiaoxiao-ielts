export async function getListeningPlaybackScript(sectionId: string) {
  if (import.meta.env.DEV) {
    const local = await import('@/services/listeningPlayback.local')
    return local.getListeningPlaybackScript(sectionId)
  }

  throw new Error('Listening playback transcript is not exposed in production. Use the licensed audio asset.')
}
