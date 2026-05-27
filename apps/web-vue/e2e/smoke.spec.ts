import { expect, test } from '@playwright/test'

const routes = [
  '/#/',
  '/#/settings',
  '/#/review',
  '/#/diagnostic',
  '/#/plan',
  '/#/library',
  '/#/flashcards',
  '/#/listening',
  '/#/reading',
  '/#/writing',
  '/#/speaking',
  '/#/mock-tests',
  '/#/coach',
  '/#/missing-route',
]

test('core routes render without stale seeded recommendations', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))

  for (const route of routes) {
    await page.goto(route)
    await expect(page.locator('#app')).toBeVisible()
    await expect(page.locator('body')).not.toContainText('重写主体段二')
    await expect(page.locator('body')).not.toContainText('减少 filler 词重录')
    await expect(page.locator('body')).not.toContainText('Not Given 题型')
  }

  expect(pageErrors).toEqual([])
})

test('signed-in dashboard uses the connected Supabase profile', async ({ page }) => {
  const email = process.env.E2E_EMAIL
  const password = process.env.E2E_PASSWORD
  test.skip(!email || !password, 'E2E_EMAIL and E2E_PASSWORD are required for the authenticated smoke test.')

  await page.goto('/#/settings')
  await page.getByPlaceholder('private@example.com').fill(email!)
  await page.getByPlaceholder('至少 6 位').fill(password!)
  await page.getByRole('button', { name: '登录' }).click()

  await expect(page.getByText(`已登录：${email}`)).toBeVisible()
  await page.goto('/#/')
  await expect(page.locator('body')).toContainText('目标 6.8')
  await expect(page.locator('body')).toContainText('连续学习')
})
