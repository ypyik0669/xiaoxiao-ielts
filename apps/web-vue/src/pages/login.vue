<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="login-copy">
        <span class="status-pill primary">Private IELTS Workspace</span>
        <h1>先登录，再进入学习系统</h1>
        <p>所有写作、口语、错题、闪卡、签到和红包进度都会绑定到这个账号。</p>
      </div>

      <form class="login-card" @submit.prevent="submit">
        <div>
          <p class="page-kicker">BandBoost</p>
          <h2>{{ mode === 'signin' ? '登录' : '创建账号' }}</h2>
        </div>

        <label>
          <span>邮箱</span>
          <input v-model.trim="email" type="email" autocomplete="email" required />
        </label>

        <label>
          <span>密码</span>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            minlength="6"
            required
          />
        </label>

        <label class="remember-row">
          <input v-model="rememberMe" type="checkbox" />
          <span>Remember me</span>
        </label>

        <p v-if="message" class="login-message" :class="{ error: Boolean(error) }">
          {{ message }}
        </p>

        <button class="btn" type="submit" :disabled="auth.loading">
          {{ auth.loading ? '处理中...' : mode === 'signin' ? '登录进入' : '注册并进入' }}
        </button>

        <button class="btn btn-secondary" type="button" @click="toggleMode">
          {{ mode === 'signin' ? '还没有账号，创建一个' : '已有账号，去登录' }}
        </button>
      </form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/supabase-auth'
import { getRememberedEmail, isRememberMeEnabled } from '@/services/authRemember'
import { isSafeLocalRedirect } from '@/router/authGuard'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const mode = ref<'signin' | 'signup'>('signin')
const email = ref(getRememberedEmail())
const password = ref('')
const rememberMe = ref(isRememberMeEnabled())
const error = ref('')
const message = computed(() => error.value)

async function submit() {
  error.value = ''
  const result = mode.value === 'signin'
    ? await auth.signIn(email.value, password.value, { rememberMe: rememberMe.value })
    : await auth.signUp(email.value, password.value, { rememberMe: rememberMe.value })

  if (result.error) {
    error.value = result.error.message
    return
  }

  await router.replace(redirectTarget())
}

function toggleMode() {
  mode.value = mode.value === 'signin' ? 'signup' : 'signin'
  error.value = ''
}

function redirectTarget() {
  const redirect = route.query.redirect
  return isSafeLocalRedirect(redirect) ? redirect : '/'
}
</script>

<style scoped>
.login-page {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 2rem;
  background:
    linear-gradient(135deg, rgba(124, 140, 255, 0.16), transparent 36%),
    var(--bg);
}

.login-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(340px, 420px);
  gap: 2rem;
  width: min(980px, 100%);
  align-items: center;
}

.login-copy h1 {
  max-width: 560px;
  margin-top: 1rem;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 5vw, 4.8rem);
  line-height: 1;
}

.login-copy p {
  max-width: 520px;
  margin-top: 1rem;
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1.7;
}

.login-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: rgba(16, 20, 30, 0.94);
  box-shadow: var(--shadow-soft);
}

.login-card h2 {
  margin-top: 0.2rem;
  font-size: 1.35rem;
}

.login-card label {
  display: grid;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.login-card input[type='email'],
.login-card input[type='password'] {
  width: 100%;
  padding: 0.72rem 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
}

.remember-row {
  display: flex !important;
  grid-template-columns: none !important;
  align-items: center;
  gap: 0.5rem !important;
}

.login-message {
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.login-message.error {
  color: var(--danger);
}

@media (max-width: 760px) {
  .login-panel {
    grid-template-columns: 1fr;
  }
}
</style>
