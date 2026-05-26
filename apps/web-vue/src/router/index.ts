import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/index.vue')
  },
  {
    path: '/diagnostic',
    name: 'diagnostic',
    component: () => import('@/pages/diagnostic.vue')
  },
  {
    path: '/plan',
    name: 'plan',
    component: () => import('@/pages/plan.vue')
  },
  {
    path: '/library',
    name: 'library',
    component: () => import('@/pages/library.vue')
  },
  {
    path: '/listening',
    name: 'listening',
    component: () => import('@/pages/listening.vue')
  },
  {
    path: '/reading',
    name: 'reading',
    component: () => import('@/pages/reading.vue')
  },
  {
    path: '/writing',
    name: 'writing',
    component: () => import('@/pages/writing.vue')
  },
  {
    path: '/speaking',
    name: 'speaking',
    component: () => import('@/pages/speaking.vue')
  },
  {
    path: '/mock-tests',
    name: 'mock-tests',
    component: () => import('@/pages/mock-tests.vue')
  },
  {
    path: '/review',
    name: 'review',
    component: () => import('@/pages/review.vue')
  },
  {
    path: '/flashcards',
    name: 'flashcards',
    component: () => import('@/pages/flashcards.vue')
  },
  {
    path: '/coach',
    name: 'coach',
    component: () => import('@/pages/coach.vue')
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/pages/settings.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
