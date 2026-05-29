import { listeningSections } from '@/content/listening'
import { listeningPlaybackScripts } from '@/content/listeningObjective.local'

export function getListeningPlaybackScript(sectionId: string) {
  if (sectionId === 'l-full-mock') {
    return [1, 2, 3, 4]
      .map((part) => {
        const section = listeningSections.find(item => item.sectionNumber === part)
        const script = section ? listeningPlaybackScripts[section.id] : ''
        return script ? `Part ${part}. ${script}` : ''
      })
      .filter(Boolean)
      .join('\n\n')
  }

  return listeningPlaybackScripts[sectionId] ?? ''
}
