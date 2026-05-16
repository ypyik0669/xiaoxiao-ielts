import type { RubricResult } from '@/types'

export async function scoreWritingWithAI(
  essay: string,
  prompt: string,
  taskType: 'task1' | 'task2'
): Promise<RubricResult> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL

  // Try Supabase Edge Function if configured
  if (supabaseUrl && supabaseUrl !== 'http://localhost:54321') {
    try {
      const { supabase } = await import('@/lib/supabase')
      const { data, error } = await supabase.functions.invoke('score-writing', {
        body: { essay, prompt, taskType },
      })
      if (!error && data) return data as RubricResult
    } catch {
      // Fall back to mock on error
    }
  }

  return mockRubricResult(essay, taskType)
}

function mockRubricResult(essay: string, taskType: 'task1' | 'task2'): RubricResult {
  const words = essay.trim().split(/\s+/).filter(Boolean).length
  const minWords = taskType === 'task2' ? 250 : 150
  const wordRatio = Math.min(1, words / minWords)
  const baseScore = wordRatio > 0.8 ? 5.0 : 4.5

  return {
    TR: { score: baseScore, tags: ['立场明确', '论证展开不足'], suggestion: '重写主体段二，加入"解释-例子-结果"三层展开' },
    CC: { score: baseScore + 0.5, tags: ['段落清晰', '衔接词机械'], suggestion: '减少 but/however，尝试 while/whereas' },
    LR: { score: baseScore, tags: ['词类变换不足', '同词重复高'], suggestion: '为核心论点补充3个同义替换词块' },
    GRA: { score: baseScore, tags: ['简单句稳定', '复杂从句错误'], suggestion: '复训条件句和定语从句' },
    predictedScore: baseScore,
    topPriority: '论证展开 — 主体段需要"解释+例子+结果"三层结构',
  }
}
