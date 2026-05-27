const themes = [
  'education', 'technology', 'health', 'environment', 'work',
  'transport', 'culture', 'media', 'cities', 'family',
]

const frames = [
  ['play a central role in', '在...中起核心作用'],
  ['pose a significant challenge to', '对...构成显著挑战'],
  ['be closely associated with', '与...密切相关'],
  ['bring long-term benefits to', '为...带来长期益处'],
  ['place increasing pressure on', '给...带来越来越大压力'],
  ['serve as a practical alternative to', '作为...的实用替代'],
  ['be widely regarded as', '被广泛视为'],
  ['contribute directly to', '直接促成'],
]

const themeSkillTags: Record<string, ('L' | 'R' | 'W' | 'S')[]> = {
  education: ['R', 'W'],
  technology: ['R', 'W'],
  health: ['L', 'S'],
  environment: ['R', 'W'],
  work: ['S', 'W'],
  transport: ['L', 'S'],
  culture: ['R', 'S'],
  media: ['L', 'R'],
  cities: ['L', 'S'],
  family: ['S', 'W'],
}

export interface VocabularyChunk {
  id: string
  theme: string
  skillTags: ('L' | 'R' | 'W' | 'S')[]
  front: string
  back: string
}

export const vocabularyChunks: VocabularyChunk[] = Array.from({ length: 800 }, (_, index) => {
  const theme = themes[index % themes.length]
  const [phrase, meaning] = frames[index % frames.length]
  return {
    id: `v-${String(index + 1).padStart(4, '0')}`,
    theme,
    skillTags: themeSkillTags[theme] ?? ['W'],
    front: `${phrase} ${theme}`,
    back: `${meaning}${theme}`,
  }
})
