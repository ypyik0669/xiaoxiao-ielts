import {
  calibrateSpeakingScore,
  calibrateWritingScore,
  type SpeakingCriterion,
  type WritingCriterion,
  type WritingTaskType,
} from "../supabase/functions/_shared/ieltsExaminer.ts";

type UnknownRecord = Record<string, unknown>;

const writingCriteria = ["TR", "CC", "LR", "GRA"] as const;
const speakingCriteria = ["FC", "LR", "GRA", "P"] as const;

interface EvalResult {
  id: string;
  kind: "writing" | "speaking";
  predictedScore: number;
  examinerBand: number;
  absoluteError: number;
  confidence: string;
  limitingFeatures: string[];
}

const inputPath = Deno.args[0] ??
  new URL("../fixtures/ielts-scoring-eval/sample.json", import.meta.url)
    .pathname;
const rawSamples = JSON.parse(await Deno.readTextFile(inputPath));

if (!Array.isArray(rawSamples)) {
  throw new Error("Evaluation file must contain an array of samples.");
}

const results = rawSamples.map(evaluateSample);
const sampleCount = results.length;
const mae = sampleCount
  ? results.reduce((sum, result) => sum + result.absoluteError, 0) / sampleCount
  : 0;
const withinHalfBandRate = sampleCount
  ? results.filter((result) => result.absoluteError <= 0.5).length / sampleCount
  : 0;
const exactBandRate = sampleCount
  ? results.filter((result) => result.absoluteError === 0).length / sampleCount
  : 0;

console.log(JSON.stringify(
  {
    sampleCount,
    mae: roundMetric(mae),
    withinHalfBandRate: roundMetric(withinHalfBandRate),
    exactBandRate: roundMetric(exactBandRate),
    results,
  },
  null,
  2,
));

if (sampleCount === 0) {
  throw new Error("Evaluation file has no samples.");
}

function evaluateSample(value: unknown): EvalResult {
  const sample = asRecord(value, "sample");
  const kind = sample.kind;

  if (kind === "writing") {
    return evaluateWriting(sample);
  }

  if (kind === "speaking") {
    return evaluateSpeaking(sample);
  }

  throw new Error("Sample kind must be writing or speaking.");
}

function evaluateWriting(sample: UnknownRecord): EvalResult {
  const taskType = readWritingTaskType(sample.taskType);
  const calibration = calibrateWritingScore({
    taskType,
    prompt: readString(sample.prompt, "prompt"),
    essay: readString(sample.response, "response"),
    criterionScores: readScores<WritingCriterion>(
      sample.criterionScores,
      writingCriteria,
      "criterionScores",
    ),
    evidenceCount: readNonNegativeInteger(
      sample.evidenceCount,
      "evidenceCount",
    ),
    requestedScore: readOptionalNumber(
      sample.modelRequestedScore,
      "modelRequestedScore",
    ),
  });
  return buildResult(sample, "writing", calibration);
}

function evaluateSpeaking(sample: UnknownRecord): EvalResult {
  const calibration = calibrateSpeakingScore({
    durationSec: readPositiveNumber(sample.durationSec, "durationSec"),
    criterionScores: readScores<SpeakingCriterion>(
      sample.criterionScores,
      speakingCriteria,
      "criterionScores",
    ),
    evidenceCount: readNonNegativeInteger(
      sample.evidenceCount,
      "evidenceCount",
    ),
    requestedScore: readOptionalNumber(
      sample.modelRequestedScore,
      "modelRequestedScore",
    ),
  });
  return buildResult(sample, "speaking", calibration);
}

function buildResult(
  sample: UnknownRecord,
  kind: "writing" | "speaking",
  calibration: ReturnType<typeof calibrateWritingScore>,
): EvalResult {
  const examinerBand = readPositiveNumber(sample.examinerBand, "examinerBand");
  const absoluteError = Math.abs(calibration.predictedScore - examinerBand);
  return {
    id: readString(sample.id, "id"),
    kind,
    predictedScore: calibration.predictedScore,
    examinerBand,
    absoluteError: roundMetric(absoluteError),
    confidence: calibration.confidence,
    limitingFeatures: calibration.limitingFeatures.map((feature) =>
      feature.code
    ),
  };
}

function asRecord(value: unknown, label: string): UnknownRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value as UnknownRecord;
}

function readScores<T extends string>(
  value: unknown,
  keys: readonly T[],
  label: string,
): Record<T, number> {
  const record = asRecord(value, label);
  return keys.reduce((scores, key) => {
    scores[key] = readPositiveNumber(record[key], `${label}.${key}`);
    return scores;
  }, {} as Record<T, number>);
}

function readWritingTaskType(value: unknown): WritingTaskType {
  if (value === "task1" || value === "task2") return value;
  throw new Error("taskType must be task1 or task2.");
}

function readString(value: unknown, label: string) {
  if (typeof value === "string" && value.trim()) return value.trim();
  throw new Error(`${label} must be a non-empty string.`);
}

function readPositiveNumber(value: unknown, label: string) {
  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric >= 0) return numeric;
  throw new Error(`${label} must be a non-negative number.`);
}

function readNonNegativeInteger(value: unknown, label: string) {
  return Math.round(readPositiveNumber(value, label));
}

function readOptionalNumber(value: unknown, label: string) {
  if (value === undefined || value === null) return undefined;
  return readPositiveNumber(value, label);
}

function roundMetric(value: number) {
  return Math.round(value * 1000) / 1000;
}
