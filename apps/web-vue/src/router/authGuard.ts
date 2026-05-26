import type { RouteLocationNormalized } from 'vue-router'

export interface AuthGuardState {
  isLoggedIn: boolean
  initialize: () => Promise<void>
}

export async function resolveAuthRedirect(
  to: Pick<RouteLocationNormalized, 'fullPath' | 'meta' | 'query'>,
  auth: AuthGuardState,
) {
  await auth.initialize()

  if (to.meta.publicOnly && auth.isLoggedIn) {
    return isSafeLocalRedirect(to.query.redirect)
      ? to.query.redirect
      : '/'
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  return true
}

export function isSafeLocalRedirect(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
}
