export const LOCALE_STORAGE_KEY = 'xiaoxiao-ielts-locale'

export type Locale = 'zh-CN' | 'en-US'

const LOCALES: Locale[] = ['zh-CN', 'en-US']

const messages = {
  'zh-CN': {
    'app.syncWarningLabel': '同步提醒',
    'settings.kicker': '私人设置',
    'settings.title': '私人备考设置',
    'settings.appearanceTitle': '外观和语言',
    'settings.themeLabel': '主题',
    'settings.themeSystem': '跟随系统',
    'settings.themeLight': '浅色',
    'settings.themeDark': '深色',
    'settings.localeLabel': '界面语言',
    'settings.localeZh': '中文',
    'settings.localeEn': 'English',
    'settings.localeNote': '当前只迁移了高频界面标签；课程内容和训练题保持原文。',
    'settings.cloudTitle': '云端同步',
    'settings.cloudSignedIn': '已登录：{email}',
    'settings.cloudSignedOut': '登录后可以把私人计划和今日进度同步到 Supabase。',
    'settings.cloudConnected': '已连接',
    'settings.cloudDisconnected': '未登录',
    'settings.email': '邮箱',
    'settings.password': '密码',
    'settings.passwordPlaceholder': '至少 6 位',
    'settings.signIn': '登录',
    'settings.signUp': '注册',
    'settings.pushCloud': '上传本地计划',
    'settings.pullCloud': '从云端恢复',
    'settings.signOut': '退出登录',
    'settings.profileTitle': '学习者资料',
    'settings.learnerName': '学习者称呼',
    'settings.currentBand': '当前水平',
    'settings.targetBand': '目标分数',
    'settings.examDate': '预计考试日期',
    'settings.daytimeBlock': '白天学习时段',
    'settings.eveningBlock': '睡前学习时段',
    'settings.sleepTime': '睡觉时间',
    'settings.weakSkillsTitle': '需要加强的科目',
    'settings.skillListening': '听力',
    'settings.skillReading': '阅读',
    'settings.skillWriting': '写作',
    'settings.skillSpeaking': '口语',
    'settings.savePlanTitle': '保存计划',
    'settings.savePlanCopy': '保存后首页、学习计划和今日任务会按新目标重新生成。',
    'settings.savePlanButton': '保存并重新生成任务',
    'settings.resetPlanButton': '恢复默认私人计划',
    'settings.aiHealthTitle': 'Gemini 口语状态',
    'settings.aiHealthCopy': '检查 Supabase Edge Function、Gemini API key 和口语/备用评分模型是否可以正常响应。',
    'settings.aiHealthChecking': '检查中...',
    'settings.aiHealthButton': '检查 Gemini 连接',
    'settings.backupTitle': '隐私和备份',
    'settings.backupCopy': '本机计划、错题和闪卡可以导出成 JSON。写作 AI 评分默认由 DeepSeek 处理，口语和备用评分由 Gemini 处理。',
    'settings.backupButton': '导出本机备份',
    'settings.saved': '已保存。首页今日任务已按新目标更新。',
    'settings.reset': '已恢复默认私人计划。',
    'settings.cloudSaveFailed': '云端保存失败。',
    'settings.cloudSaveFailedWithMessage': '云端保存失败：{message}',
    'settings.signInSuccess': '已登录，可以同步云端数据。',
    'settings.signUpSuccess': '已注册。若 Supabase 要求邮箱验证，请先完成验证再登录。',
    'settings.signOutSuccess': '已退出登录，本机仍保留本地计划。',
    'settings.pushSuccess': '已上传到 Supabase，包含计划、进度、错题和闪卡。',
    'settings.pushFailed': '云端上传失败。',
    'settings.pullSuccess': '已从 Supabase 恢复计划、进度、错题和闪卡。',
    'settings.pullFailed': '云端恢复失败。',
    'settings.healthFailed': 'Gemini 检查失败。',
  },
  'en-US': {
    'app.syncWarningLabel': 'Sync warning',
    'settings.kicker': 'Private settings',
    'settings.title': 'IELTS study settings',
    'settings.appearanceTitle': 'Appearance and language',
    'settings.themeLabel': 'Theme',
    'settings.themeSystem': 'System',
    'settings.themeLight': 'Light',
    'settings.themeDark': 'Dark',
    'settings.localeLabel': 'Interface language',
    'settings.localeZh': '中文',
    'settings.localeEn': 'English',
    'settings.localeNote': 'Only high-traffic interface labels are migrated for now; lesson content and practice prompts stay in their source language.',
    'settings.cloudTitle': 'Cloud sync',
    'settings.cloudSignedIn': 'Signed in: {email}',
    'settings.cloudSignedOut': 'Sign in to sync your private plan and daily progress to Supabase.',
    'settings.cloudConnected': 'Connected',
    'settings.cloudDisconnected': 'Signed out',
    'settings.email': 'Email',
    'settings.password': 'Password',
    'settings.passwordPlaceholder': 'At least 6 characters',
    'settings.signIn': 'Sign in',
    'settings.signUp': 'Create account',
    'settings.pushCloud': 'Upload local plan',
    'settings.pullCloud': 'Restore from cloud',
    'settings.signOut': 'Sign out',
    'settings.profileTitle': 'Learner profile',
    'settings.learnerName': 'Learner name',
    'settings.currentBand': 'Current band',
    'settings.targetBand': 'Target band',
    'settings.examDate': 'Expected test date',
    'settings.daytimeBlock': 'Daytime study block',
    'settings.eveningBlock': 'Bedtime study block',
    'settings.sleepTime': 'Sleep time',
    'settings.weakSkillsTitle': 'Skills to strengthen',
    'settings.skillListening': 'Listening',
    'settings.skillReading': 'Reading',
    'settings.skillWriting': 'Writing',
    'settings.skillSpeaking': 'Speaking',
    'settings.savePlanTitle': 'Save plan',
    'settings.savePlanCopy': 'After saving, the home page, study plan, and daily tasks regenerate against the new target.',
    'settings.savePlanButton': 'Save and regenerate tasks',
    'settings.resetPlanButton': 'Restore default private plan',
    'settings.aiHealthTitle': 'Gemini speaking status',
    'settings.aiHealthCopy': 'Checks whether the Supabase Edge Function, Gemini API key, and speaking/fallback scoring model respond correctly.',
    'settings.aiHealthChecking': 'Checking...',
    'settings.aiHealthButton': 'Check Gemini connection',
    'settings.backupTitle': 'Privacy and backup',
    'settings.backupCopy': 'Local plans, error logs, and flashcards can be exported as JSON. Writing AI scoring defaults to DeepSeek; speaking and fallback scoring use Gemini.',
    'settings.backupButton': 'Export local backup',
    'settings.saved': 'Saved. Today\'s home tasks were updated for the new target.',
    'settings.reset': 'Default private plan restored.',
    'settings.cloudSaveFailed': 'Cloud save failed.',
    'settings.cloudSaveFailedWithMessage': 'Cloud save failed: {message}',
    'settings.signInSuccess': 'Signed in. Cloud sync is available.',
    'settings.signUpSuccess': 'Account created. If Supabase requires email verification, verify before signing in.',
    'settings.signOutSuccess': 'Signed out. Your local plan remains on this device.',
    'settings.pushSuccess': 'Uploaded to Supabase, including plan, progress, error log, and flashcards.',
    'settings.pushFailed': 'Cloud upload failed.',
    'settings.pullSuccess': 'Restored plan, progress, error log, and flashcards from Supabase.',
    'settings.pullFailed': 'Cloud restore failed.',
    'settings.healthFailed': 'Gemini check failed.',
  },
} as const

export type MessageKey = keyof typeof messages['zh-CN']

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && LOCALES.includes(value as Locale)
}

export function readLocalePreference(storage = getLocalStorage()): Locale {
  const saved = storage?.getItem(LOCALE_STORAGE_KEY)
  return isLocale(saved) ? saved : 'zh-CN'
}

export function writeLocalePreference(locale: Locale, storage = getLocalStorage()) {
  storage?.setItem(LOCALE_STORAGE_KEY, locale)
}

export function applyLocale(locale: Locale, root: HTMLElement = document.documentElement) {
  root.lang = locale
}

export function t(locale: Locale, key: MessageKey, params: Record<string, string | number> = {}): string {
  const template = String(messages[locale][key] ?? messages['zh-CN'][key])
  return Object.entries(params).reduce(
    (message, [name, value]) => message.replaceAll(`{${name}}`, String(value)),
    template,
  )
}

function getLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}
