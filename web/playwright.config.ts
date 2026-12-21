import { defineConfig } from '@playwright/test'

const preview = Boolean(process.env.E2E_PREVIEW)
const baseURL = 'http://127.0.0.1:4196'
export default defineConfig({
  testDir: './e2e',
  timeout: 35_000,
  expect: { timeout: 7_000 },
  reporter: 'list',
  workers: 1,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: process.env.PW_SINGLE_PROCESS
      ? { args: ['--single-process', '--no-zygote'] }
      : {},
  },
  webServer: {
    command: `npm run ${preview ? 'preview' : 'dev'} -- --host 127.0.0.1 --port 4196 --strictPort`,
    url: baseURL,
    timeout: 60_000,
    reuseExistingServer: false,
  },
})
