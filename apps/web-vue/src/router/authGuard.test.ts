import { describe, expect, it, vi } from 'vitest'
import { resolveAuthRedirect } from './authGuard'

describe('auth route guard', () => {
  it('redirects signed-out users to login with the original destination', async () => {
    const auth = makeAuth(false)

    const redirect = await resolveAuthRedirect({
      fullPath: '/writing?part=task2',
      meta: { requiresAuth: true },
      query: {},
    }, auth)

    expect(auth.initialize).toHaveBeenCalled()
    expect(redirect).toEqual({
      name: 'login',
      query: { redirect: '/writing?part=task2' },
    })
  })

  it('sends signed-in users away from login to the requested redirect target', async () => {
    const redirect = await resolveAuthRedirect({
      fullPath: '/login?redirect=/profile',
      meta: { publicOnly: true },
      query: { redirect: '/profile' },
    }, makeAuth(true))

    expect(redirect).toEqual('/profile')
  })

  it('ignores protocol-relative login redirects', async () => {
    const redirect = await resolveAuthRedirect({
      fullPath: '/login?redirect=//evil.example',
      meta: { publicOnly: true },
      query: { redirect: '//evil.example' },
    }, makeAuth(true))

    expect(redirect).toBe('/')
  })
})

function makeAuth(isLoggedIn: boolean) {
  return {
    isLoggedIn,
    initialize: vi.fn().mockResolvedValue(undefined),
  }
}
