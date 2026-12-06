import { defineConfig } from '@playwright/test';

const production = process.env.OBSIDIAN_TEST_PRODUCTION === '1';
const port = Number(process.env.OBSIDIAN_TEST_PORT || (production ? 4175 : 4174));
const origin = `http://127.0.0.1:${port}`;
const configuredPath = process.env.PUBLIC_SITE_URL
  ? new URL(process.env.PUBLIC_SITE_URL).pathname
  : (process.env.OBSIDIAN_BASE_PATH ?? '/');
const path = configuredPath.endsWith('/') ? configuredPath : configuredPath + '/';
const url = origin + path;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: url,
    browserName: 'chromium',
    channel: process.env.OBSIDIAN_BROWSER_CHANNEL || undefined,
    reducedMotion: 'reduce',
  },
  webServer: {
    command: `node node_modules/astro/bin/astro.mjs ${production ? 'preview' : 'dev'} --host 127.0.0.1 --port ${port}`,
    url,
    reuseExistingServer: !process.env.CI,
  },
});
