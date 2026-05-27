# External IELTS Sources

This project can use external IELTS resources only when license and provenance allow it.

## Checked Sources

| Source | License observed | How this app uses it |
| --- | --- | --- |
| https://github.com/zeeklog/IELTS | No license file found | Source index only. Do not copy PDFs, audio, transcripts, or book content into the app. |
| https://zeeklog.github.io/IELTS/ | No license file found | Source index only. |
| https://github.com/BaixuanLi/IELTS-Prompt | No license file found | Reference for scoring-output ideas only; do not copy prompt text verbatim. |
| https://github.com/YANZHANLIN/ielts-claude-skills | MIT | Scoring and coaching structure may be adapted. |
| https://github.com/Gaohaoyang/pte-crx | No license file found | Product-pattern reference only; do not reuse code. |
| https://github.com/yuy879143-coder/ielts-claude-skills | No license file found | Reference only; do not copy skill text verbatim. |
| https://github.com/cooolink/ai-en-teacher | MIT | Adult-learning and tutor workflow structure may be adapted. |
| https://ielts.org/about-the-test/sample-test-questions | Official IELTS public sample index; copyright not granted for redistribution | Format guidance only. Do not copy official sample passages, questions, audio, transcripts, or answers into the app. |
| https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading | Official IELTS public test-format page; copyright not granted for redistribution | Reading structure guidance only: section count, question families, answer constraints, and skill focus. |
| https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking | Official IELTS public test-format page; copyright not granted for redistribution | Speaking structure guidance only: three-part interview shape, cue-card timing, and discussion style. |
| https://ielts.org/cdn/ielts-sample-tests/ielts-listening-sample-tasks-2023.pdf | Official IELTS public sample PDF; copyright not granted for redistribution | Listening task-format guidance only. Do not copy official recordings, transcripts, tasks, or answer keys. |
| https://liuxue.koolearn.com/ielts/mock/ | No redistribution license detected | Source index only. Do not copy mock-test passages, questions, audio, answers, or analysis without written permission. |
| https://ieltsonlinetests.com/zh-hans/18886636.html | Terms mention copyright takedown requests and the page references Cambridge-source material | Source index only. Do not mirror Cambridge IELTS passages, questions, audio, transcripts, answers, or PDFs. |
| https://www.ieltscb.com/paper/list?cid=1 | No redistribution license detected; page contains unlock/access prompts | Source index only. Do not bypass access controls or copy locked materials. |

## Rule

Keep the offline library self-contained through original/generated practice material unless a source clearly permits redistribution. For unlicensed or copyrighted exam materials, store metadata and source links only.

For this content refresh, listening and reading practice texts were written as original IELTS-style material. Official IELTS pages were consulted only to match broad task format, timing, and question-type expectations.

`scripts/crawl-ielts-source-index.mjs` may be used to create a metadata-only source index at `content/source-index/ielts-source-index.json`. It intentionally stores titles, headings, and links only; it must not be changed into a bulk downloader for third-party passages, audio, PDFs, transcripts, answer keys, or paid/unlocked content unless a written redistribution license is recorded here first.
