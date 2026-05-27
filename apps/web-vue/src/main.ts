import { createApp, watch } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/supabase-auth';
import { useDashboardStore } from './stores/dashboard';
import { useFlashcardStore } from './stores/flashcard';
import { useGamificationStore } from './stores/gamification';
import { debugWarn } from './services/debugLog';

// Global styles can live here or in dedicated files within src/styles
import './styles/global.css';

const pinia = createPinia();

const app = createApp(App);

app.use(pinia);
app.use(router);

const auth = useAuthStore();
const dashboard = useDashboardStore();
const flashcards = useFlashcardStore();
const gamification = useGamificationStore();
let cloudSyncToken = 0;

watch(
  () => auth.user?.id ?? null,
  async userId => {
    const token = ++cloudSyncToken;
    dashboard.connectCloudUser(userId);
    flashcards.connectCloudUser(userId);
    gamification.connectCloudUser(userId);
    if (!userId) return;

    const results = await Promise.allSettled([
      dashboard.syncFromCloud(userId),
      flashcards.syncFromCloud(userId),
      gamification.syncFromCloud(userId),
    ]);

    if (token !== cloudSyncToken) return;
    const failed = results.find(result => result.status === 'rejected');
    if (failed) {
      debugWarn('[cloud-sync] initial sync failed', failed.reason);
    }
  },
  { immediate: true },
);

void auth.initialize();

app.mount('#app');
