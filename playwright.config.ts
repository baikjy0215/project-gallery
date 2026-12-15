import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173/project-gallery/'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    viewport: { width: 1280, height: 900 },
    channel: 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command:
      'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /project-gallery/',
    url: baseURL,
  },
})
