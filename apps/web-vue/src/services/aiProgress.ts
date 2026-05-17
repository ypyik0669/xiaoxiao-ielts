export function getWritingScoringStage(elapsedSeconds: number) {
  if (elapsedSeconds < 4) return 'AI 正在读取题目和作文'
  if (elapsedSeconds < 9) return 'AI 正在按 IELTS 四项标准拆解作文'
  if (elapsedSeconds < 16) return 'Gemini 正在给出分项评分和证据'
  return 'AI 正在整理最优先改进建议'
}

export function getSpeakingScoringStage(elapsedSeconds: number) {
  if (elapsedSeconds < 4) return 'AI 正在上传录音'
  if (elapsedSeconds < 10) return 'AI 正在转写真实语音'
  if (elapsedSeconds < 18) return 'Gemini 正在按 IELTS 口语四项标准评分'
  return 'AI 正在整理口语反馈和最优先建议'
}
