// End-to-end tests of the Material 3 frontend against the real server and its demo data.
// Run from frontend/: npm run e2e (starts `python -m uxa serve` on port 8765 unless one is running).
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.UXA_E2E_PORT || 8765);

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" } },
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "off", reducedMotion: "reduce" },
  projects: [
    { name: "expanded", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
    { name: "medium", use: { ...devices["Desktop Chrome"], viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 } },
    { name: "compact", use: { ...devices["Pixel 7"], deviceScaleFactor: 1 } },
  ],
  webServer: {
    command: `python -m uxa serve --port ${PORT}`,
    cwd: "..",
    url: `http://127.0.0.1:${PORT}/api/analysis`,
    timeout: 240_000,
    reuseExistingServer: true,
  },
});
