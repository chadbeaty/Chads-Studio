import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3170);

// Runs against a production build (`npm run build` first), on an iPhone-sized screen first.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    actionTimeout: 10_000,
    baseURL: process.env.LIVE_URL ?? `http://localhost:${port}`,
    // Cloud sessions ship one pre-installed Chromium; point at it when asked (CI installs its own).
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  projects: [
    { name: "iphone", use: { ...devices["iPhone 13"], browserName: "chromium" } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testMatch: /pages\.spec\.ts/ },
  ],
  webServer: process.env.LIVE_URL ? undefined : { command: `npx next start -p ${port}`, url: `http://localhost:${port}`, reuseExistingServer: true, timeout: 120_000 },
});
