import { expect, test } from '@playwright/test'

test('builds the GT1-EVO', async ({ page }) => {
  let count = 0
  const screenshot = () =>
    page.screenshot({ path: `e2e/screenshots/${String(++count).padStart(2, '0')}.png` })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const stepBuilt = page.getByText('Step built', { exact: true })

  await page.goto('/')
  await page.getByRole('link', { name: /GT1-EVO.*steps/ }).click()
  await expect(button('All counted')).toBeVisible()
  await screenshot()
  await button('All counted').click()

  await expect(button('Next step')).toBeVisible()
  // The label of the previous step stays for a moment.
  await expect(stepBuilt).toBeHidden()
  while (await button('Next step').isVisible()) {
    await expect(stepBuilt).toBeVisible()
    await screenshot()
    await button('Next step').click()
    await expect(stepBuilt).toBeHidden()
  }

  await screenshot()
  await button('I built it').click()
  await expect(page.getByRole('heading', { name: 'You built it' })).toBeVisible()
  await screenshot()
  await page.getByText('All assemblies').click()
  await expect(page).toHaveURL('/')
})
