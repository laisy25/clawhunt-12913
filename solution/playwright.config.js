import { defineConfig } from "@playwright/test";

const port = process.env.E2E_PORT || "4319";
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [
    ["list"],
    ["html", { outputFolder: "../artifacts/playwright-report", open: "never" }],
  ],
  outputDir: "../artifacts/playwright-results",
  use: {
    baseURL,
    browserName: "chromium",
    channel: process.env.PW_CHANNEL || "chrome",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
