import { defineConfig } from '@playwright/test'

export default defineConfig({
  testMatch: '**/tests/*.spec.js',
  use: {
    baseURL: process.env.TEST_URL || 'http://127.0.0.1:4173',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: process.env.TEST_URL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
})
