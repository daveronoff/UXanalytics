// Package 6: every destination passes axe (WCAG 2.2 AA) in Dark and in the Wireframe theme as well; the default
// light theme is covered by app.spec.ts. The theme is stored before the first paint, as the theme menu does.
import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const THEMES: { name: string; theme: string; palette: string; attrs: Record<string, string | null> }[] = [
  { name: "dark", theme: "dark", palette: "", attrs: { "data-theme": "dark", "data-palette": null } },
  { name: "wireframe", theme: "light", palette: "wireframe", attrs: { "data-theme": "light", "data-palette": "wireframe" } },
  { name: "wireframe dark", theme: "dark", palette: "wireframe", attrs: { "data-theme": "dark", "data-palette": "wireframe" } },
];
const PATHS = ["/", "/personas", "/journeys", "/jobs", "/jobs/procurement_order", "/pains", "/pains/signals", "/pains/needs", "/trends", "/trends/impact",
  "/traffic", "/traffic/channels", "/traffic/organisations", "/trust", "/trust/privacy", "/conversions",
  "/admin", "/admin/connectors", "/admin/personas", "/admin/releases", "/admin/jtbd", "/admin/goals", "/admin/page-mapping", "/admin/alerts", "/admin/privacy"];

for (const t of THEMES) {
  test.describe(`theme: ${t.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(([theme, palette]) => {
        localStorage.setItem("uxa-theme", theme);
        if (palette) localStorage.setItem("uxa-palette", palette);
      }, [t.theme, t.palette]);
    });
    for (const path of PATHS) {
      test(`${path} passes axe`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
        await page.goto(path);
        await expect(page.locator("#app h1.m3-headline")).toBeVisible();
        for (const [k, v] of Object.entries(t.attrs)) {
          if (v === null) await expect(page.locator("html")).not.toHaveAttribute(k, /.+/);
          else await expect(page.locator("html")).toHaveAttribute(k, v);
        }
        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
        expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}
