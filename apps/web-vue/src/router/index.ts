import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/supabase-auth';
import { resolveAuthRedirect } from './authGuard';

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    publicOnly?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login.vue'),
    meta: { publicOnly: true },
  },
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/index.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/diagnostic',
    name: 'diagnostic',
    component: () => import('@/pages/diagnostic.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/plan',
    name: 'plan',
    component: () => import('@/pages/plan.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/library',
    name: 'library',
    component: () => import('@/pages/library.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/listening',
    name: 'listening',
    component: () => import('@/pages/listening.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/reading',
    name: 'reading',
    component: () => import('@/pages/reading.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/writing',
    name: 'writing',
    component: () => import('@/pages/writing.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/speaking',
    name: 'speaking',
    component: () => import('@/pages/speaking.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/mock-tests',
    name: 'mock-tests',
    component: () => import('@/pages/mock-tests.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/review',
    name: 'review',
    component: () => import('@/pages/review.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/flashcards',
    name: 'flashcards',
    component: () => import('@/pages/flashcards.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/coach',
    name: 'coach',
    component: () => import('@/pages/coach.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/pages/settings.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/pages/profile.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/streak-repair',
    name: 'streak-repair',
    component: () => import('@/pages/streak-repair.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found.vue'),
    meta: { requiresAuth: true },
  }
];

const router = createRouter({
  history: import.meta.env.VITE_ROUTER_MODE === 'web' ? createWebHistory() : createWebHashHistory(),
  routes
});

router.beforeEach((to) => resolveAuthRedirect(to, useAuthStore()));

export default router;
