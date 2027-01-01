import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3200);

// Runs against a production build (`npm run build` first). Enquiries go to a scratch folder, never to real storage.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  reporter: [["list"]],
  use: {
    actionTimeout: 10_000,
    baseURL: `http://localhost:${port}`,
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  projects: [
    { name: "phone", use: { ...devices["iPhone 13"], browserName: "chromium" } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { LEADS_DIR: "test-results/leads", ADMIN_PASSWORD: "only-for-these-tests", SESSION_SECRET: "only-for-these-tests-only-for-these-tests", RESEND_API_KEY: "", SITE_URL: "" },
  },
});
