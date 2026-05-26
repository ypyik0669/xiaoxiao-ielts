export const IELTS_SCORING_RUBRIC_VERSION =
  "ielts-public-descriptors-2023-structured-v1";

export type WritingTaskType = "task1" | "task2";
export type WritingCriterion = "TR" | "CC" | "LR" | "GRA";
export type SpeakingCriterion = "FC" | "LR" | "GRA" | "P";
export type ConfidenceLevel = "low" | "medium" | "high";

export interface LimitingFeature {
  code: string;
  label: string;
  severity: "warning" | "major" | "critical";
  maxBand: number;
  evidence: string;
}

export interface ScoreRange {
  low: number;
  high: number;
}

export interface CalibrationResult {
  predictedScore: number;
  scoreRange: ScoreRange;
  confidence: ConfidenceLevel;
  limitingFeatures: LimitingFeature[];
  bandRationale: string;
  rubricVersion: string;
}

export interface WritingCalibrationInput {
  taskType: WritingTaskType;
  prompt: string;
  essay: string;
  criterionScores: Record<WritingCriterion, number>;
  evidenceCount: number;
  requestedScore?: number;
}

export interface SpeakingCalibrationInput {
  durationSec: number;
  criterionScores: Record<SpeakingCriterion, number>;
  evidenceCount: number;
  requestedScore?: number;
}

export const WRITING_CRITERIA: Record<WritingCriterion, string> = {
  TR: "Task Response / Task Achievement",
  CC: "Coherence and Cohesion",
  LR: "Lexical Resource",
  GRA: "Grammatical Range and Accuracy",
};

export const SPEAKING_CRITERIA: Record<SpeakingCriterion, string> = {
  FC: "Fluency and Coherence",
  LR: "Lexical Resource",
  GRA: "Grammatical Range and Accuracy",
  P: "Pronunciation",
};

export const WRITING_BAND_ANCHORS = [
  "Band 7: addresses the main task parts, develops a clear position, logically organises ideas, uses enough flexible vocabulary, and has frequent error-free sentences.",
  "Band 6: addresses the task but may be uneven, has a clear overall progression, uses adequate vocabulary, and attempts complex structures with noticeable errors.",
  "Band 5: only partly addresses the task or develops ideas thinly, organisation may be mechanical, vocabulary is limited or repetitive, and errors may cause some difficulty.",
];

export const SPEAKING_BAND_ANCHORS = [
  "Band 7: speaks at length without much effort, uses flexible vocabulary, produces a range of structures, and is generally easy to understand.",
  "Band 6: can keep speaking but with hesitation or repair, has enough vocabulary for the topic, mixes simple and complex grammar, and pronunciation is generally intelligible.",
  "Band 5: speech often depends on repetition or self-correction, vocabulary is limited, grammar errors are frequent, and pronunciation may require effort from the listener.",
];

export function buildWritingExaminerInstructions(taskType: WritingTaskType) {
  const taskCriterion = taskType === "task2"
    ? "Task Response (TR)"
    : "Task Achievement (TA/TR)";
  return [
    `Use the public IELTS Writing band-descriptor logic for ${taskCriterion}, CC, LR, and GRA.`,
    "Score only the submitted answer against the prompt. Ignore the learner target band and do not reward effort, fluency, or ambition without task evidence.",
    "A higher band is allowed only when the answer fully fits the positive features of that band and does not show limiting negative features.",
    "Look for limiting features before assigning scores: underlength response, list/note-form answer, copied prompt language, memorised/template language, off-topic content, missing overview or unsupported position.",
    `Band anchors: ${WRITING_BAND_ANCHORS.join(" ")}`,
    "Return JSON only. Include criterion scores, concrete evidence from the answer, limitingFeatures, scoreRange, confidence, and a conservative bandRationale.",
  ].join("\n");
}

export function buildSpeakingExaminerInstructions() {
  return [
    "Use the public IELTS Speaking band-descriptor logic for FC, LR, GRA, and Pronunciation.",
    "Score only the actual recorded performance. Pronunciation and fluency must be based on the audio, not just the transcript.",
    "A higher band is allowed only when the recording fully fits the positive features of that band and does not show limiting negative features.",
    "Look for limiting features before assigning scores: very short response, silence, memorised answer, no direct response to prompt, excessive hesitation, unintelligible pronunciation, or transcript uncertainty.",
    `Band anchors: ${SPEAKING_BAND_ANCHORS.join(" ")}`,
    "Return JSON only. Include transcript, criterion scores, concrete audio/transcript evidence, limitingFeatures, scoreRange, confidence, and a conservative bandRationale.",
  ].join("\n");
}

export function detectWritingLimitingFeatures(input: {
  taskType: WritingTaskType;
  prompt: string;
  essay: string;
}): LimitingFeature[] {
  const wordCount = countWords(input.essay);
  const minWords = input.taskType === "task2" ? 250 : 150;
  const lines = input.essay.split(/\r?\n/).map((line) => line.trim()).filter(
    Boolean,
  );
  const listLineCount =
    lines.filter((line) => /^(?:[-*]|\u2022|\d+[.)])\s+/.test(line)).length;
  const promptOverlap = promptOverlapRatio(input.prompt, input.essay);
  const features: LimitingFeature[] = [];

  if (wordCount === 0) {
    features.push({
      code: "NO_RESPONSE",
      label: "No rateable response",
      severity: "critical",
      maxBand: 0,
      evidence: "No essay text was submitted.",
    });
    return features;
  }

  if (wordCount <= 20) {
    features.push({
      code: "VERY_SHORT_WRITING",
      label: "Very short writing response",
      severity: "critical",
      maxBand: 1,
      evidence: `Only ${wordCount} words were submitted.`,
    });
  }

  if (wordCount < minWords) {
    features.push({
      code: "UNDER_WORD_COUNT",
      label: "Below IELTS minimum word count",
      severity: "major",
      maxBand: wordCount < minWords * 0.6 ? 5 : 6,
      evidence: `${wordCount}/${minWords} words.`,
    });
  }

  if (
    lines.length > 1 && listLineCount >= 2 &&
    listLineCount / lines.length >= 0.5
  ) {
    features.push({
      code: "LIST_OR_NOTE_FORM",
      label: "List or note-form response",
      severity: "major",
      maxBand: 5,
      evidence:
        `${listLineCount}/${lines.length} non-empty lines look like bullets or numbered notes.`,
    });
  }

  if (promptOverlap >= 0.35 && wordCount < minWords * 1.1) {
    features.push({
      code: "PROMPT_COPYING",
      label: "High prompt-language overlap",
      severity: "major",
      maxBand: 5,
      evidence: `${
        Math.round(promptOverlap * 100)
      }% of essay content words overlap with the prompt.`,
    });
  }

  return features;
}

export function detectSpeakingLimitingFeatures(
  input: { durationSec: number },
): LimitingFeature[] {
  if (!Number.isFinite(input.durationSec) || input.durationSec <= 0) {
    return [{
      code: "NO_RATEABLE_AUDIO",
      label: "No rateable audio",
      severity: "critical",
      maxBand: 0,
      evidence: "The recording has no valid speaking duration.",
    }];
  }

  if (input.durationSec < 15) {
    return [{
      code: "VERY_SHORT_RESPONSE",
      label: "Very short speaking response",
      severity: "critical",
      maxBand: 4.5,
      evidence: `Only ${
        Math.round(input.durationSec)
      } seconds of speech were submitted.`,
    }];
  }

  if (input.durationSec < 35) {
    return [{
      code: "SHORT_RESPONSE",
      label: "Short speaking response",
      severity: "major",
      maxBand: 5.5,
      evidence: `Only ${
        Math.round(input.durationSec)
      } seconds of speech were submitted.`,
    }];
  }

  return [];
}

export function calibrateWritingScore(
  input: WritingCalibrationInput,
): CalibrationResult {
  const limitingFeatures = detectWritingLimitingFeatures(input);
  return calibrateScore({
    criterionScores: input.criterionScores,
    evidenceCount: input.evidenceCount,
    requestedScore: input.requestedScore,
    limitingFeatures,
  });
}

export function calibrateSpeakingScore(
  input: SpeakingCalibrationInput,
): CalibrationResult {
  const limitingFeatures = detectSpeakingLimitingFeatures(input);
  return calibrateScore({
    criterionScores: input.criterionScores,
    evidenceCount: input.evidenceCount,
    requestedScore: input.requestedScore,
    limitingFeatures,
  });
}

function calibrateScore(input: {
  criterionScores: Record<string, number>;
  evidenceCount: number;
  requestedScore?: number;
  limitingFeatures: LimitingFeature[];
}): CalibrationResult {
  const roundedCriteria = Object.values(input.criterionScores).map(roundBand);
  const criterionAverage = averageBand(roundedCriteria);
  const requested = Number.isFinite(input.requestedScore)
    ? roundBand(Number(input.requestedScore))
    : criterionAverage;
  const conservativeBase = Math.min(criterionAverage, requested);
  const maxBand = input.limitingFeatures.reduce(
    (cap, feature) => Math.min(cap, feature.maxBand),
    9,
  );
  const predictedScore = roundBand(Math.min(conservativeBase, maxBand));
  const confidence = confidenceFromEvidence(
    input.evidenceCount,
    input.limitingFeatures,
  );
  const scoreRange = scoreRangeFor(predictedScore, confidence, maxBand);
  const featureCodes = input.limitingFeatures.map((feature) => feature.code);
  const bandRationale = [
    `criterionAverage=${criterionAverage.toFixed(1)}`,
    `modelRequested=${requested.toFixed(1)}`,
    `calibrated=${predictedScore.toFixed(1)}`,
    featureCodes.length ? `limits=${featureCodes.join(",")}` : "limits=none",
    `confidence=${confidence}`,
  ].join("; ");

  return {
    predictedScore,
    scoreRange,
    confidence,
    limitingFeatures: input.limitingFeatures,
    bandRationale,
    rubricVersion: IELTS_SCORING_RUBRIC_VERSION,
  };
}

function confidenceFromEvidence(
  evidenceCount: number,
  features: LimitingFeature[],
): ConfidenceLevel {
  if (features.some((feature) => feature.severity === "critical")) return "low";
  if (evidenceCount < 2) return "low";
  if (features.some((feature) => feature.severity === "major")) return "medium";
  if (evidenceCount >= 4) return "high";
  return "medium";
}

function scoreRangeFor(
  score: number,
  confidence: ConfidenceLevel,
  maxBand: number,
): ScoreRange {
  const spread = confidence === "high"
    ? 0.5
    : confidence === "medium"
    ? 1
    : 1.5;
  return {
    low: roundBand(Math.max(0, score - spread / 2)),
    high: roundBand(Math.min(maxBand, 9, score + spread / 2)),
  };
}

function averageBand(values: number[]) {
  if (!values.length) return 0;
  return roundBand(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}

export function roundBand(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(9, Math.round(value * 2) / 2));
}

function countWords(text: string) {
  return contentWords(text).length;
}

function promptOverlapRatio(prompt: string, essay: string) {
  const promptWords = new Set(contentWords(prompt));
  const essayWords = contentWords(essay);
  if (!promptWords.size || !essayWords.length) return 0;
  const overlapping = essayWords.filter((word) => promptWords.has(word)).length;
  return overlapping / essayWords.length;
}

function contentWords(text: string) {
  return (text.toLowerCase().match(/[a-z]+(?:[-'][a-z]+)?|\d+(?:\.\d+)?/g) ||
    [])
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

const stopWords = new Set([
  "the",
  "and",
  "for",
  "that",
  "this",
  "with",
  "are",
  "was",
  "were",
  "from",
  "have",
  "has",
  "had",
  "not",
  "but",
  "you",
  "your",
  "their",
  "they",
  "them",
  "can",
  "will",
  "would",
  "should",
  "could",
  "some",
  "many",
  "much",
  "more",
  "less",
  "about",
  "into",
  "than",
]);
