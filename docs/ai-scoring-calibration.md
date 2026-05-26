# AI Scoring Calibration

The scoring flow now treats Gemini/DeepSeek as evidence extractors and draft examiners, then runs a local IELTS calibration pass before returning a band.

## Current Flow

- Writing uses DeepSeek first and Gemini Flash as fallback.
- Speaking uses Gemini Flash with native audio input.
- Both prompts require public IELTS band-descriptor logic, criterion-level evidence, limiting features, confidence, and score range.
- The shared calibrator caps scores for deterministic limiting features such as underlength writing, list/note-form writing, copied prompt language, missing audio duration, and very short speaking responses.
- Frontend panels show the calibrated score, confidence, score range, and limiting features.

## What This Is Not

This is not real model training. Gemini and DeepSeek API calls here are closed hosted models; the project can prompt, route, validate, and calibrate them, but it cannot fine-tune their internal weights from this codebase alone.

## How To Make It Examiner-Grade

Use anonymized examiner-labelled samples as the source of truth:

1. Collect writing and speaking attempts with criterion bands and overall bands from qualified IELTS examiners.
2. Store only consented, anonymized samples. Audio data needs explicit handling because pronunciation and fluency are personal performance data.
3. Run the local evaluation harness:

   ```powershell
   .\.tools\deno\deno.exe run --allow-read scripts\eval-ai-scoring.ts fixtures\ielts-scoring-eval\sample.json
   ```

4. Track MAE, exact-band rate, and within-half-band rate by task type, speaking part, band range, and limiting feature.
5. Tighten prompts and calibration caps only when the labelled evaluation set shows a repeatable error pattern.

The included fixture is only a smoke test for the harness. Replace it with real examiner labels before treating metrics as product accuracy.
