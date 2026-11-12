import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// Next同梱の公式ローダーで、開発サーバーと同じ.env設定を読み込む。
loadEnvConfig(process.cwd(), true);

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const baseURL = `http://localhost:3000${basePath}/`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [["line"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: {
    // 静的書き出しではnext startを使えないため、E2Eは開発サーバーで実行する。
    command: "npm run dev",
    url: baseURL,
    env: {
      PLAYWRIGHT_TEST: "1",
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
