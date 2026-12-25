import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:8000';
const chromium = '/usr/bin/chromium';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    colorScheme: 'light',
    launchOptions: { executablePath: existsSync(chromium) ? chromium : undefined },
  },
  webServer: { command: 'npm run dev', url: baseURL },
});
