import { defineConfig } from '@playwright/test'

export default defineConfig({
  outputDir: 'test-results',
  timeout: 3 * 60_000,
  expect: { timeout: 15_000 },
  use: { browserName: 'chromium', actionTimeout: 15_000, baseURL: 'http://localhost:4199' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4199 --strictPort',
    cwd: '..',
    url: 'http://localhost:4199',
  },
})
