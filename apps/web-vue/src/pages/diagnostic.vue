<template>
  <div class="page-shell diagnostic-page">
    <header class="page-header">
      <div>
        <p class="page-kicker">基线诊断</p>
        <h1 class="page-title">先测准当前水平，再安排每天怎么练。</h1>
        <p class="page-subtitle">
          诊断会用本地题库覆盖听、读、写、说四项，输出当前能力画像、弱项优先级和下一步训练路线。不需要付费 AI 调用。
        </p>
      </div>
      <button class="btn" @click="startDiagnostic">{{ diagnosticCtaLabel }}</button>
    </header>

    <section class="hero-panel diagnostic-hero">
      <div class="hero-copy">
        <p class="hero-overline">约 {{ totalDiagnosticMinutes }} 分钟完成</p>
        <h2>一份可以直接指导学习安排的本地诊断。</h2>
        <p>
          听力和阅读按正确率估分；写作和口语用文本证据、时长和自检项给出保守估计。结果适合决定先练哪一科，而不是替代正式模考评分。
        </p>
      </div>
      <div class="hero-summary">
        <div class="summary-row">
          <span>当前 → 目标</span>
          <strong>{{ targetBandRange }}</strong>
        </div>
        <div class="summary-row">
          <span>训练周期</span>
          <strong>{{ remainingPlanWeeks }} 周</strong>
        </div>
        <div class="summary-row">
          <span>使用材料</span>
          <strong>{{ dailyBundleLabel }}</strong>
        </div>
      </div>
    </section>

    <section class="diagnostic-grid">
      <article v-for="item in diagnostics" :key="item.key" class="card diagnostic-card">
        <div class="skill-row">
          <span class="skill-dot" :class="item.className"></span>
          <div>
            <h2>{{ item.skill }}</h2>
            <span>{{ item.duration }} · {{ item.contentTitle }}</span>
          </div>
        </div>
        <p>{{ item.description }}</p>
        <div class="card-meta">
          <span>{{ item.output }}</span>
        </div>
      </article>
    </section>

    <section v-if="diagnosticStarted" class="card diagnostic-runner" aria-live="polite">
      <div class="runner-header">
        <div>
          <span class="status-pill" :class="diagnosticResult ? 'success' : 'primary'">
            {{ diagnosticResult ? '诊断完成' : '诊断进行中' }}
          </span>
          <h2 class="section-title">{{ diagnosticRunnerTitle }}</h2>
          <p class="section-copy">{{ diagnosticRunnerCopy }}</p>
        </div>
        <div class="diagnostic-score" v-if="diagnosticResult">
          <span>估计总分</span>
          <strong>{{ formatBand(diagnosticResult.scores.overall) }}</strong>
        </div>
      </div>

      <div class="diagnostic-steps" role="tablist" aria-label="诊断项目">
        <button
          v-for="(item, i) in diagnostics"
          :key="item.key"
          class="diagnostic-step"
          :class="{ active: currentDiagnostic === i, done: isDiagnosticStepDone(i) }"
          type="button"
          @click="currentDiagnostic = i"
        >
          <span>{{ i + 1 }}</span>
          <strong>{{ item.skill }}</strong>
        </button>
      </div>

      <div class="diagnostic-workspace">
        <section v-if="activeDiagnostic.key === 'L'" class="diagnostic-task">
          <div class="task-source">
            <h3>{{ dailyContent.listening.title }}</h3>
            <p>{{ dailyContent.listening.description }}</p>
            <AudioPlayer
              :isPlaying="diagnosticListeningIsPlaying"
              :hasPlayed="diagnosticListeningHasPlayed"
              :hasStarted="diagnosticListeningStarted"
              :currentTime="diagnosticListeningTime"
              :totalTime="diagnosticListeningDuration"
              :canFinish="false"
              :canPause="true"
              :canSeek="canControlDiagnosticListening"
              :description="diagnosticListeningDescription"
              @play="handleDiagnosticListeningPlay"
              @pause="handleDiagnosticListeningPause"
              @seek="handleDiagnosticListeningSeek"
              @finish="handleDiagnosticListeningFinish"
            />
            <p
              v-if="showDiagnosticListeningVoiceStatus"
              class="diagnostic-audio-status"
              :class="{ warning: diagnosticListeningVoiceQuality === 'basic' }"
            >
              {{ diagnosticListeningVoiceStatus }}
            </p>
            <p v-if="diagnosticListeningError" class="diagnostic-audio-error">{{ diagnosticListeningError }}</p>
            <textarea
              v-model="diagnosticListeningNotes"
              class="diagnostic-notes"
              :disabled="!diagnosticListeningIsPlaying"
              placeholder="播放时记录：日期 / 编号 / 地点 / 转折 / 信号词"
            ></textarea>
          </div>
          <div class="question-list">
            <label v-for="question in dailyContent.listening.questions" :key="question.id" class="answer-field">
              <span>{{ question.id }}. {{ question.question }}</span>
              <input
                v-model="listeningAnswers[question.id]"
                type="text"
                :disabled="!diagnosticListeningIsPlaying && !diagnosticListeningHasPlayed"
                :placeholder="diagnosticListeningHasPlayed || diagnosticListeningIsPlaying ? question.type : '先播放听力，再作答'"
              />
            </label>
          </div>
        </section>

        <section v-else-if="activeDiagnostic.key === 'R'" class="diagnostic-task">
          <div class="task-source">
            <h3>{{ dailyContent.reading.title }}</h3>
            <p class="source-text">{{ dailyContent.reading.content }}</p>
          </div>
          <div class="question-list">
            <label v-for="question in dailyContent.reading.questions" :key="question.id" class="answer-field">
              <span>{{ question.id }}. {{ question.question }}</span>
              <input v-model="readingAnswers[question.id]" type="text" :placeholder="`Paragraph ${question.paragraphRef}`" />
            </label>
          </div>
        </section>

        <section v-else-if="activeDiagnostic.key === 'W'" class="diagnostic-task">
          <div class="task-source">
            <h3>{{ dailyContent.writingTask2.title }}</h3>
            <p>{{ dailyContent.writingTask2.prompt }}</p>
            <ul>
              <li v-for="checkpoint in dailyContent.writingTask2.checkpoints" :key="checkpoint">{{ checkpoint }}</li>
            </ul>
          </div>
          <div class="evidence-panel">
            <label class="answer-field">
              <span>粘贴 8-12 分钟内写出的 Task 2 片段</span>
              <textarea v-model="writingText" rows="10" placeholder="Write or paste your diagnostic essay evidence here."></textarea>
            </label>
            <div class="check-grid">
              <label v-for="item in writingChecklistItems" :key="item.key">
                <input v-model="writingChecklist[item.key]" type="checkbox" />
                <span>{{ item.label }}</span>
              </label>
            </div>
          </div>
        </section>

        <section v-else class="diagnostic-task">
          <div class="task-source">
            <h3>{{ dailyContent.speaking.topic }}</h3>
            <ol>
              <li v-for="prompt in dailyContent.speaking.prompts" :key="prompt">{{ prompt }}</li>
            </ol>
            <p v-if="dailyContent.speaking.followUps?.length">
              追问：{{ dailyContent.speaking.followUps.join(' / ') }}
            </p>
          </div>
          <div class="evidence-panel">
            <label class="answer-field">
              <span>录音后手动粘贴转写，或直接输入你的回答要点</span>
              <textarea v-model="speakingTranscript" rows="8" placeholder="Paste your spoken answer transcript here."></textarea>
            </label>
            <label class="answer-field compact">
              <span>回答时长（秒）</span>
              <input v-model.number="speakingSeconds" type="number" min="0" max="180" />
            </label>
            <div class="check-grid">
              <label v-for="item in speakingChecklistItems" :key="item.key">
                <input v-model="speakingChecklist[item.key]" type="checkbox" />
                <span>{{ item.label }}</span>
              </label>
            </div>
          </div>
        </section>
      </div>

      <div class="diagnostic-actions">
        <button class="btn secondary" type="button" :disabled="currentDiagnostic === 0" @click="currentDiagnostic -= 1">上一项</button>
        <button v-if="currentDiagnostic < diagnostics.length - 1" class="btn" type="button" @click="currentDiagnostic += 1">下一项</button>
        <button v-else class="btn" type="button" :disabled="!canFinishDiagnostic || diagnosticScoringSubmitting" @click="finishDiagnostic">
          {{ diagnosticScoringSubmitting ? '评分中...' : '生成诊断结果' }}
        </button>
      </div>
      <p v-if="diagnosticScoringError" class="diagnostic-finish-error">{{ diagnosticScoringError }}</p>
      <p v-if="currentDiagnostic === diagnostics.length - 1 && !canFinishDiagnostic" class="diagnostic-finish-hint">
        需要补齐：{{ diagnosticMissingRequirements.join(' / ') }}。
      </p>
    </section>

    <section v-if="diagnosticResult" class="result-grid">
      <article class="card result-card score-profile">
        <h2 class="section-title">四科估分</h2>
        <div class="score-grid">
          <div v-for="item in scoreItems" :key="item.key">
            <span>{{ item.label }}</span>
            <strong>{{ formatBand(item.score) }}</strong>
          </div>
        </div>
      </article>

      <article class="card result-card">
        <h2 class="section-title">弱项优先级</h2>
        <div class="weakness-list">
          <div v-for="item in diagnosticResult.weaknesses" :key="item.skill" class="weakness-item">
            <span>{{ item.label }} · {{ formatBand(item.score) }}</span>
            <strong>{{ item.weakness }}</strong>
            <small>{{ item.evidence }}</small>
          </div>
        </div>
      </article>

      <article class="card result-card">
        <h2 class="section-title">推荐下一步</h2>
        <div class="route-list">
          <button v-for="item in diagnosticResult.recommendedRoutes" :key="item.skill" class="route-item" type="button" @click="router.push(item.route)">
            <span>{{ item.title }}</span>
            <strong>{{ item.reason }}</strong>
          </button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import { getDailyContentBundle } from '@/services/contentLibrary'
import { todayIso } from '@/services/privateStudyPlan'
import { scoreLocalDiagnostic, type LocalDiagnosticResult } from '@/services/diagnosticScoring'
import { scoreListeningObjectiveAnswers, scoreReadingObjectiveAnswers } from '@/services/objectiveAnswerKeys'
import { getListeningPlaybackScript } from '@/services/listeningPlayback'
import AudioPlayer from '@/components/listening/AudioPlayer.vue'
import {
  createProfessionalListeningUtterances,
  describeProfessionalEnglishVoiceStatus,
  estimateProfessionalListeningDuration,
  getSpeechSynthesis,
  preloadEnglishVoices,
  waitForEnglishVoices,
} from '@/services/speechSynthesis'

type DiagnosticKey = 'L' | 'R' | 'W' | 'S'
type WritingChecklistKey = 'taskResponse' | 'structure' | 'lexicalRange' | 'grammarControl'
type SpeakingChecklistKey = 'fluency' | 'lexicalRange' | 'grammarControl' | 'pronunciation'

const router = useRouter()
const store = useDashboardStore()
const diagnosticStarted = ref(false)
const currentDiagnostic = ref(0)
const diagnosticResult = ref<LocalDiagnosticResult | null>(null)
const dailyContent = getDailyContentBundle(todayIso())

const listeningAnswers = reactive<Record<number, string>>({})
const readingAnswers = reactive<Record<number, string>>({})
const writingText = ref('')
const speakingTranscript = ref('')
const speakingSeconds = ref(dailyContent.speaking.targetTimeSec)
const diagnosticListeningIsPlaying = ref(false)
const diagnosticListeningHasPlayed = ref(false)
const diagnosticListeningTime = ref(0)
const diagnosticListeningNotes = ref('')
const diagnosticListeningError = ref('')
const diagnosticListeningScript = ref('')
const diagnosticScoringError = ref('')
const diagnosticScoringSubmitting = ref(false)
const diagnosticListeningVoiceStatus = ref('')
const diagnosticListeningVoiceQuality = ref<'professional' | 'basic' | 'missing'>('missing')
const diagnosticListeningAudioDuration = ref(0)
const DIAGNOSTIC_AUDIO_PLAYBACK_RATE = 0.9
const writingChecklist = reactive<Record<WritingChecklistKey, boolean>>({
  taskResponse: false,
  structure: false,
  lexicalRange: false,
  grammarControl: false,
})
const speakingChecklist = reactive<Record<SpeakingChecklistKey, boolean>>({
  fluency: false,
  lexicalRange: false,
  grammarControl: false,
  pronunciation: false,
})

const diagnostics = computed(() => [
  { key: 'L' as const, skill: '听力', description: '用本地 Section 题检查细节捕捉、同义替换和笔记节奏。', duration: '8 分钟', output: '正确率估分', className: 'listening', contentTitle: dailyContent.listening.title },
  { key: 'R' as const, skill: '阅读', description: '用本地 Passage 检查略读速度、定位效率和段落证据。', duration: '8 分钟', output: '正确率估分', className: 'reading', contentTitle: dailyContent.reading.title },
  { key: 'W' as const, skill: '写作', description: '用 Task 2 片段、自检项和长度给出保守本地估计。', duration: '12 分钟', output: '证据估分', className: 'writing', contentTitle: dailyContent.writingTask2.title },
  { key: 'S' as const, skill: '口语', description: '用口语题卡、转写文本、时长和自检项判断主要限制。', duration: '7 分钟', output: '证据估分', className: 'speaking', contentTitle: dailyContent.speaking.topic },
])

const writingChecklistItems: { key: WritingChecklistKey; label: string }[] = [
  { key: 'taskResponse', label: '立场明确并回应题目' },
  { key: 'structure', label: '段落主线清楚' },
  { key: 'lexicalRange', label: '有 topic vocabulary 和替换' },
  { key: 'grammarControl', label: '句子错误不影响理解' },
]

const speakingChecklistItems: { key: SpeakingChecklistKey; label: string }[] = [
  { key: 'fluency', label: '能连续回答，停顿少' },
  { key: 'lexicalRange', label: '有具体词组，不只用 basic words' },
  { key: 'grammarControl', label: '时态和句型基本稳定' },
  { key: 'pronunciation', label: '发音清楚，重音可懂' },
]

const activeDiagnostic = computed(() => diagnostics.value[currentDiagnostic.value] ?? diagnostics.value[0])
const totalDiagnosticMinutes = computed(() => diagnostics.value.reduce((sum, item) => sum + parseInt(item.duration, 10), 0))
const remainingPlanWeeks = computed(() => Math.max(1, 11 - store.currentWeek))
const targetBandRange = computed(() => `${formatBand(store.privateProfile.currentBand)} → ${formatBand(store.targetScore)}`)
const dailyBundleLabel = computed(() => `${dailyContent.listening.id} / ${dailyContent.reading.id}`)
const diagnosticListeningDuration = computed(() => {
  if (dailyContent.listening.audioUrl && diagnosticListeningAudioDuration.value > 0) {
    return Math.ceil(diagnosticListeningAudioDuration.value)
  }
  return estimateProfessionalListeningDuration(diagnosticListeningScript.value)
})
const diagnosticListeningStarted = computed(() =>
  diagnosticListeningIsPlaying.value || diagnosticListeningHasPlayed.value || diagnosticListeningTime.value > 0
)
const canControlDiagnosticListening = computed(() => Boolean(dailyContent.listening.audioUrl && hasDiagnosticAudioSupport()))
const showDiagnosticListeningVoiceStatus = computed(() => Boolean(diagnosticListeningVoiceStatus.value) && !canControlDiagnosticListening.value)
const diagnosticListeningDescription = computed(() =>
  dailyContent.listening.audioUrl && hasDiagnosticAudioSupport()
    ? `高质量英文音频 · ${DIAGNOSTIC_AUDIO_PLAYBACK_RATE.toFixed(2)}x 语速 · 可暂停/5秒跳转`
    : diagnosticListeningVoiceStatus.value
      ? `${diagnosticListeningVoiceStatus.value} · 可暂停`
      : '专业英文语音 · 可暂停'
)
const readingEvidenceCount = computed(() =>
  dailyContent.reading.questions.filter(question => Boolean((readingAnswers[question.id] ?? '').trim())).length
)
const writingEvidenceWordCount = computed(() =>
  writingText.value.trim().split(/\s+/).filter(Boolean).length
)
const speakingEvidenceWordCount = computed(() =>
  speakingTranscript.value.trim().split(/\s+/).filter(Boolean).length
)
const diagnosticMissingRequirements = computed(() => {
  const missing: string[] = []
  if (!diagnosticListeningHasPlayed.value) missing.push('Listening playback')
  if (readingEvidenceCount.value < Math.max(1, Math.ceil(dailyContent.reading.questions.length * 0.5))) missing.push('Reading answers')
  if (writingEvidenceWordCount.value < 40) missing.push('Writing evidence')
  if (speakingEvidenceWordCount.value < 12 || Number(speakingSeconds.value) < 20) missing.push('Speaking evidence')
  return missing
})
const canFinishDiagnostic = computed(() => diagnosticMissingRequirements.value.length === 0)
const diagnosticCtaLabel = computed(() => diagnosticResult.value ? '查看学习计划' : diagnosticStarted.value ? '继续诊断' : '开始诊断')
const diagnosticRunnerTitle = computed(() => diagnosticResult.value ? '诊断已完成' : `当前项目：${activeDiagnostic.value.skill}`)
const diagnosticRunnerCopy = computed(() => diagnosticResult.value
  ? '结果已经按四科估分、弱项证据和推荐路线整理完成。'
  : '按顺序完成四项，也可以点击步骤切换补录证据。'
)
const scoreItems = computed(() => diagnosticResult.value ? [
  { key: 'L', label: '听力', score: diagnosticResult.value.scores.L },
  { key: 'R', label: '阅读', score: diagnosticResult.value.scores.R },
  { key: 'W', label: '写作', score: diagnosticResult.value.scores.W },
  { key: 'S', label: '口语', score: diagnosticResult.value.scores.S },
] : [])

let diagnosticListeningInterval: ReturnType<typeof setInterval> | null = null
let diagnosticListeningTimeout: ReturnType<typeof setTimeout> | null = null
let diagnosticListeningPauseTimeout: ReturnType<typeof setTimeout> | null = null
let diagnosticListeningStartupTimeout: ReturnType<typeof setTimeout> | null = null
let diagnosticListeningUtterances: SpeechSynthesisUtterance[] = []
let diagnosticListeningAudioElement: HTMLAudioElement | null = null
let diagnosticListeningCanceling = false
let diagnosticSpeechHasStarted = false

onMounted(() => {
  preloadEnglishVoices()
  refreshDiagnosticVoiceStatus()
  if (!shouldUseDiagnosticAudio()) void loadDiagnosticListeningScript()
})

onUnmounted(() => {
  stopDiagnosticListening()
})

function startDiagnostic() {
  if (diagnosticResult.value) {
    router.push('/plan')
    return
  }
  diagnosticStarted.value = true
}

async function finishDiagnostic() {
  if (!canFinishDiagnostic.value) {
    currentDiagnostic.value = 0
    diagnosticListeningError.value = '请先完整播放一次听力音频，再生成诊断结果。'
    return
  }

  handleDiagnosticListeningFinish()
  diagnosticScoringError.value = ''
  diagnosticScoringSubmitting.value = true
  try {
    const [listeningScore, readingScore] = await Promise.all([
      scoreListeningObjectiveAnswers(dailyContent.listening.id, dailyContent.listening.questions, listeningAnswers),
      scoreReadingObjectiveAnswers(dailyContent.reading.id, dailyContent.reading.questions, readingAnswers),
    ])
    diagnosticResult.value = scoreLocalDiagnostic({
      listening: listeningScore,
      reading: readingScore,
      writing: {
        text: writingText.value,
        checklist: { ...writingChecklist },
      },
      speaking: {
        transcript: speakingTranscript.value,
        seconds: Number(speakingSeconds.value) || 0,
        checklist: { ...speakingChecklist },
      },
    })
  } catch (error) {
    diagnosticScoringError.value = error instanceof Error ? error.message : '诊断评分暂时不可用，请稍后重试。'
  } finally {
    diagnosticScoringSubmitting.value = false
  }
}

async function handleDiagnosticListeningPlay() {
  if (diagnosticListeningHasPlayed.value) return
  if (diagnosticListeningAudioElement && !diagnosticListeningIsPlaying.value) {
    resumeDiagnosticAudio()
    return
  }
  if (diagnosticListeningUtterances.length && !diagnosticListeningIsPlaying.value) {
    resumeDiagnosticSpeech()
    return
  }
  if (diagnosticListeningIsPlaying.value) return
  if (shouldUseDiagnosticAudio()) {
    if (!startDiagnosticAudio()) {
      failDiagnosticListening('听力音频暂时不可用，请稍后重试。')
    }
    return
  }
  if (!diagnosticListeningScript.value.trim()) {
    await loadDiagnosticListeningScript()
  }
  if (!diagnosticListeningScript.value.trim()) {
    diagnosticListeningError.value = '听力播放脚本暂时不可用。'
    return
  }

  const synth = getSpeechSynthesis()
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    diagnosticListeningError.value = '当前浏览器没有可用的英文朗读引擎，请换 Chrome/Edge 或检查系统语音设置。'
    return
  }

  stopDiagnosticListening()
  await waitForEnglishVoices(synth)
  refreshDiagnosticVoiceStatus()
  const utterances = createProfessionalListeningUtterances(diagnosticListeningScript.value, synth)
  if (!utterances.length) {
    diagnosticListeningError.value = '当前浏览器没有可用的英文朗读引擎，请换 Chrome/Edge 或检查系统语音设置。'
    return
  }

  diagnosticListeningCanceling = false
  diagnosticListeningError.value = ''
  diagnosticListeningIsPlaying.value = true
  diagnosticListeningTime.value = 0
  diagnosticListeningUtterances = utterances
  diagnosticSpeechHasStarted = false

  diagnosticListeningInterval = setInterval(() => {
    if (!diagnosticListeningIsPlaying.value) return
    diagnosticListeningTime.value = Math.min(diagnosticListeningTime.value + 1, diagnosticListeningDuration.value)
  }, 1000)

  synth.cancel()
  speakDiagnosticListeningSegment(0)
  diagnosticListeningStartupTimeout = setTimeout(() => {
    if (diagnosticListeningIsPlaying.value && !diagnosticSpeechHasStarted) {
      failDiagnosticListening('浏览器没有真正开始发声。请确认系统音量、浏览器权限和英文语音包后重新播放。')
    }
  }, 3500)
  diagnosticListeningTimeout = setTimeout(() => {
    if (diagnosticListeningIsPlaying.value) {
      failDiagnosticListening('朗读没有完整结束，请检查浏览器语音状态后重新播放听力。')
    }
  }, (diagnosticListeningDuration.value + 8) * 1000)
}

function shouldUseDiagnosticAudio() {
  return Boolean(dailyContent.listening.audioUrl) && hasDiagnosticAudioSupport()
}

function hasDiagnosticAudioSupport() {
  return typeof Audio !== 'undefined'
}

async function loadDiagnosticListeningScript() {
  try {
    diagnosticListeningScript.value = await getListeningPlaybackScript(dailyContent.listening.id)
  } catch (error) {
    diagnosticListeningError.value = error instanceof Error ? error.message : '听力播放脚本暂时不可用。'
  }
}

function startDiagnosticAudio() {
  if (!dailyContent.listening.audioUrl) return false
  stopDiagnosticAudio()
  diagnosticListeningAudioElement = new Audio(dailyContent.listening.audioUrl)
  diagnosticListeningAudioElement.playbackRate = DIAGNOSTIC_AUDIO_PLAYBACK_RATE
  diagnosticListeningVoiceStatus.value = `神经语音 MP3：${DIAGNOSTIC_AUDIO_PLAYBACK_RATE.toFixed(2)}x 慢速`
  diagnosticListeningVoiceQuality.value = 'professional'
  diagnosticListeningError.value = ''
  diagnosticListeningIsPlaying.value = true
  diagnosticListeningTime.value = 0
  diagnosticListeningAudioElement.addEventListener('loadedmetadata', () => {
    diagnosticListeningAudioDuration.value = Number.isFinite(diagnosticListeningAudioElement?.duration)
      ? diagnosticListeningAudioElement?.duration ?? 0
      : 0
    scheduleDiagnosticAudioTimeout(diagnosticListeningAudioDuration.value || diagnosticListeningDuration.value)
  }, { once: true })
  diagnosticListeningAudioElement.addEventListener('timeupdate', () => {
    diagnosticListeningTime.value = Math.floor(diagnosticListeningAudioElement?.currentTime ?? 0)
  })
  diagnosticListeningAudioElement.addEventListener('ended', () => completeDiagnosticListening(), { once: true })
  diagnosticListeningAudioElement.addEventListener('error', () => failDiagnosticListening('听力音频加载失败，请检查网络后重新播放。'), { once: true })
  void diagnosticListeningAudioElement.play().catch(() => failDiagnosticListening('听力音频无法播放，请检查浏览器权限后重试。'))
  scheduleDiagnosticAudioTimeout(Math.max(180, diagnosticListeningDuration.value))
  return true
}

function scheduleDiagnosticAudioTimeout(totalSeconds: number) {
  if (diagnosticListeningTimeout) clearTimeout(diagnosticListeningTimeout)
  diagnosticListeningTimeout = setTimeout(
    () => failDiagnosticListening('听力音频播放超时，请重新进入诊断页后再播放一次。'),
    Math.max(60, Math.ceil(totalSeconds) + 10) * 1000,
  )
}

function speakDiagnosticListeningSegment(index: number) {
  if (!diagnosticListeningIsPlaying.value) return

  const synth = getSpeechSynthesis()
  const utterance = diagnosticListeningUtterances[index]
  if (!synth || !utterance) {
    completeDiagnosticListening()
    return
  }

  utterance.onstart = () => {
    diagnosticSpeechHasStarted = true
    clearDiagnosticListeningStartupTimer()
  }
  utterance.onend = () => {
    if (diagnosticListeningCanceling) return
    diagnosticListeningPauseTimeout = setTimeout(() => speakDiagnosticListeningSegment(index + 1), 220)
  }
  utterance.onerror = () => {
    if (!diagnosticListeningCanceling) {
      diagnosticListeningError.value = '朗读被浏览器中断。请重新进入诊断页后再播放一次。'
    }
    stopDiagnosticListening()
  }
  synth.resume?.()
  synth.speak(utterance)
}

function refreshDiagnosticVoiceStatus() {
  const synth = getSpeechSynthesis()
  if (!synth) return
  const status = describeProfessionalEnglishVoiceStatus(synth.getVoices())
  diagnosticListeningVoiceStatus.value = status.description
  diagnosticListeningVoiceQuality.value = status.quality
}

function handleDiagnosticListeningFinish() {
  if (!diagnosticListeningIsPlaying.value && !diagnosticListeningAudioElement) return
  completeDiagnosticListening(true)
}

function completeDiagnosticListening(cancelSpeech = false) {
  clearDiagnosticListeningTimers()
  if (cancelSpeech) {
    diagnosticListeningCanceling = true
    getSpeechSynthesis()?.cancel()
  }
  stopDiagnosticAudio()
  diagnosticListeningIsPlaying.value = false
  diagnosticListeningHasPlayed.value = true
  diagnosticListeningTime.value = Math.max(diagnosticListeningTime.value, diagnosticListeningDuration.value)
  diagnosticListeningUtterances = []
  diagnosticSpeechHasStarted = false
}

function stopDiagnosticListening() {
  clearDiagnosticListeningTimers()
  diagnosticListeningCanceling = true
  getSpeechSynthesis()?.cancel()
  stopDiagnosticAudio()
  diagnosticListeningIsPlaying.value = false
  diagnosticListeningUtterances = []
  diagnosticSpeechHasStarted = false
}

function stopDiagnosticAudio() {
  if (!diagnosticListeningAudioElement) return
  diagnosticListeningAudioElement.pause()
  diagnosticListeningAudioElement.removeAttribute('src')
  diagnosticListeningAudioElement.load()
  diagnosticListeningAudioElement = null
}

function handleDiagnosticListeningPause() {
  if (!diagnosticListeningIsPlaying.value || diagnosticListeningHasPlayed.value) return
  clearDiagnosticListeningTimers()
  if (diagnosticListeningAudioElement) {
    diagnosticListeningAudioElement.pause()
    diagnosticListeningIsPlaying.value = false
    return
  }

  getSpeechSynthesis()?.pause?.()
  diagnosticListeningIsPlaying.value = false
}

function resumeDiagnosticAudio() {
  if (!diagnosticListeningAudioElement || diagnosticListeningHasPlayed.value) return
  diagnosticListeningError.value = ''
  diagnosticListeningIsPlaying.value = true
  void diagnosticListeningAudioElement.play().catch(() => failDiagnosticListening('听力音频无法继续播放，请检查浏览器权限后重试。'))
  const remainingSeconds = Math.max(
    8,
    Math.ceil((diagnosticListeningAudioDuration.value || diagnosticListeningDuration.value) - diagnosticListeningTime.value),
  )
  scheduleDiagnosticAudioTimeout(remainingSeconds)
}

function resumeDiagnosticSpeech() {
  const synth = getSpeechSynthesis()
  if (!synth || diagnosticListeningHasPlayed.value) return
  diagnosticListeningError.value = ''
  diagnosticListeningIsPlaying.value = true
  synth.resume?.()
  diagnosticListeningInterval = setInterval(() => {
    if (!diagnosticListeningIsPlaying.value) return
    diagnosticListeningTime.value = Math.min(diagnosticListeningTime.value + 1, diagnosticListeningDuration.value)
  }, 1000)
  diagnosticListeningTimeout = setTimeout(() => {
    if (diagnosticListeningIsPlaying.value) {
      failDiagnosticListening('朗读没有完整结束，请检查浏览器语音状态后重新播放听力。')
    }
  }, Math.max(8, diagnosticListeningDuration.value - diagnosticListeningTime.value + 8) * 1000)
}

function handleDiagnosticListeningSeek(deltaSeconds: number) {
  if (!diagnosticListeningAudioElement || diagnosticListeningHasPlayed.value) return
  const totalSeconds = Number.isFinite(diagnosticListeningAudioElement.duration) && diagnosticListeningAudioElement.duration > 0
    ? diagnosticListeningAudioElement.duration
    : diagnosticListeningDuration.value
  const nextTime = Math.max(0, Math.min(totalSeconds, diagnosticListeningAudioElement.currentTime + deltaSeconds))
  diagnosticListeningAudioElement.currentTime = nextTime
  diagnosticListeningTime.value = Math.floor(nextTime)
}

function failDiagnosticListening(message: string) {
  diagnosticListeningError.value = message
  stopDiagnosticListening()
  diagnosticListeningHasPlayed.value = false
  diagnosticListeningTime.value = 0
}

function clearDiagnosticListeningTimers() {
  if (diagnosticListeningInterval) {
    clearInterval(diagnosticListeningInterval)
    diagnosticListeningInterval = null
  }
  if (diagnosticListeningTimeout) {
    clearTimeout(diagnosticListeningTimeout)
    diagnosticListeningTimeout = null
  }
  if (diagnosticListeningPauseTimeout) {
    clearTimeout(diagnosticListeningPauseTimeout)
    diagnosticListeningPauseTimeout = null
  }
  clearDiagnosticListeningStartupTimer()
}

function clearDiagnosticListeningStartupTimer() {
  if (diagnosticListeningStartupTimeout) {
    clearTimeout(diagnosticListeningStartupTimeout)
    diagnosticListeningStartupTimeout = null
  }
}

function isDiagnosticStepDone(index: number): boolean {
  return Boolean(diagnosticResult.value) || currentDiagnostic.value > index
}

function formatBand(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, '')
}
</script>

<style scoped>
.diagnostic-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr);
  gap: 1.25rem;
  padding: 1.5rem;
}

.hero-copy {
  position: relative;
  z-index: 1;
  max-width: 720px;
}

.hero-overline {
  color: var(--primary-hover);
  font-size: 0.8125rem;
  font-weight: 650;
}

.hero-copy h2 {
  margin-top: 0.45rem;
  font-size: clamp(1.5rem, 2vw, 2rem);
  line-height: 1.2;
}

.hero-copy p:last-child {
  margin-top: 0.7rem;
  color: var(--text-secondary);
}

.hero-summary {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.75rem;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(15, 18, 26, 0.68);
}

.summary-row span {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.summary-row strong {
  font-size: 0.9375rem;
}

.diagnostic-grid,
.score-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.diagnostic-card {
  display: flex;
  min-height: 180px;
  flex-direction: column;
  gap: 1rem;
}

.skill-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.skill-row h2 {
  font-size: 1rem;
}

.skill-row span:last-child {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.skill-dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
}

.skill-dot.listening { background: var(--listening); }
.skill-dot.reading { background: var(--reading); }
.skill-dot.writing { background: var(--writing); }
.skill-dot.speaking { background: var(--speaking); }

.diagnostic-card p {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.card-meta {
  margin-top: auto;
}

.card-meta span {
  display: inline-flex;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.diagnostic-runner {
  display: grid;
  gap: 1rem;
}

.runner-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.diagnostic-score {
  display: grid;
  min-width: 110px;
  gap: 0.15rem;
  text-align: right;
}

.diagnostic-score span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.diagnostic-score strong {
  font-size: 2rem;
}

.diagnostic-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}

.diagnostic-step {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  font: inherit;
  font-size: 0.8125rem;
  text-align: left;
}

.diagnostic-step span {
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.diagnostic-step.active {
  border-color: rgba(124, 140, 255, 0.35);
  background: rgba(124, 140, 255, 0.08);
  color: var(--text-primary);
}

.diagnostic-step.done {
  color: var(--success);
}

.diagnostic-workspace {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  padding: 1rem;
  background: rgba(255, 255, 255, 0.025);
}

.diagnostic-task {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(320px, 1.1fr);
  gap: 1rem;
}

.task-source {
  min-width: 0;
}

.task-source h3 {
  font-size: 1rem;
}

.task-source p,
.task-source li,
.answer-field small,
.source-text {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.source-text {
  max-height: 300px;
  overflow: auto;
  white-space: pre-wrap;
}

.task-source :deep(.player-card) {
  margin-top: 1rem;
}

.diagnostic-notes {
  width: 100%;
  min-height: 104px;
  margin-top: 0.85rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: rgba(7, 10, 18, 0.8);
  color: var(--text-primary);
  font: inherit;
  padding: 0.75rem;
  resize: vertical;
}

.diagnostic-notes:disabled,
.answer-field input:disabled {
  opacity: 0.58;
  cursor: not-allowed;
}

.diagnostic-audio-error {
  margin-top: 0.65rem;
  color: var(--danger);
  font-size: 0.8125rem;
}

.diagnostic-audio-status {
  margin-top: 0.65rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.diagnostic-audio-status.warning {
  color: var(--warning);
}

.question-list,
.evidence-panel,
.weakness-list,
.route-list {
  display: grid;
  gap: 0.75rem;
}

.answer-field {
  display: grid;
  gap: 0.4rem;
}

.answer-field span {
  font-size: 0.875rem;
  font-weight: 650;
}

.answer-field input,
.answer-field textarea {
  width: 100%;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: rgba(7, 10, 18, 0.8);
  color: var(--text-primary);
  font: inherit;
  padding: 0.65rem 0.75rem;
}

.answer-field textarea {
  min-height: 180px;
  resize: vertical;
}

.answer-field.compact {
  max-width: 220px;
}

.check-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.check-grid label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.diagnostic-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.diagnostic-finish-hint {
  margin-top: -0.25rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
  text-align: right;
}

.diagnostic-finish-error {
  margin-top: -0.25rem;
  color: var(--danger);
  font-size: 0.8125rem;
  text-align: right;
}

.result-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.75fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 1rem;
}

.result-card {
  display: grid;
  align-content: start;
  gap: 1rem;
}

.score-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.score-grid div,
.weakness-item,
.route-item {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.025);
  padding: 0.8rem;
}

.score-grid div {
  display: grid;
  gap: 0.25rem;
}

.score-grid span,
.weakness-item span,
.route-item span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.score-grid strong {
  font-size: 1.6rem;
}

.weakness-item,
.route-item {
  display: grid;
  gap: 0.35rem;
}

.weakness-item small {
  color: var(--text-muted);
}

.route-item {
  width: 100%;
  color: var(--text-primary);
  cursor: pointer;
  font: inherit;
  text-align: left;
}

.route-item:hover {
  border-color: rgba(124, 140, 255, 0.35);
}

@media (max-width: 1180px) {
  .diagnostic-grid,
  .result-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .score-profile {
    grid-column: 1 / -1;
  }
}

@media (max-width: 900px) {
  .diagnostic-hero,
  .diagnostic-task,
  .result-grid {
    grid-template-columns: 1fr;
  }

  .runner-header {
    flex-direction: column;
  }

  .diagnostic-score {
    text-align: left;
  }

  .diagnostic-actions {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .diagnostic-grid,
  .diagnostic-steps,
  .check-grid,
  .score-grid {
    grid-template-columns: 1fr;
  }
}
</style>
