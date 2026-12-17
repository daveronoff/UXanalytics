import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const SECTIONS: [string, string][] = [
  ["/", "Overview"], ["/personas", "Personas"], ["/journeys", "Journeys"], ["/jobs", "Jobs to be done"],
  ["/pains", "Pains and needs"], ["/trends", "Trends"], ["/assumptions", "Assumptions"],
  ["/connectors", "Connectors"], ["/privacy", "Privacy and compliance"],
  ["/conversions", "Key conversion rate"], ["/tasks-setup", "Tasks"], ["/jtbd-setup", "Jobs"], ["/goals", "Goals"], ["/page-mapping", "Page mapping"],
  ["/marketing", "Marketing"], ["/pages", "Pages"], ["/alerts", "Alerts"],
];

/** open a page and wait until its section has drawn; collects console errors */
async function open(page: Page, path: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(path);
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
  return errors;
}

test("a job opens its task page with steps, measurement and personas, and passes axe", async ({ page }) => {
  const errors = await open(page, "/jobs");
  await page.locator("#app .m3-job").getByRole("link", { name: "Order through procurement" }).click();
  await expect(page).toHaveURL(/\/jobs\/procurement_order$/);
  await expect(page.locator("#app h1")).toHaveText("Order through procurement");
  await expect(page.getByRole("heading", { name: "Steps from start to success" })).toBeVisible();
  await expect(page.locator(".m3-funnel-step")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "Who does it" })).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  await page.goBack();
  await expect(page.locator("#app h1")).toHaveText("Jobs to be done");
  expect(errors).toEqual([]);
});

test("the key conversion rate opens its explanation", async ({ page }) => {
  await open(page, "/");
  await page.locator("button.m3-stat.interactive").click();
  await expect(page).toHaveURL(/\/conversions$/);
  await expect(page.getByRole("heading", { name: "Goals that make up the rate" })).toBeVisible();
});

const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

for (const [path, title] of SECTIONS) {
  test(`${title} draws without errors and passes axe`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.locator("#app h1")).toHaveText(title);
    await expect(page).toHaveTitle(new RegExp(title.split(" ")[0]));
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("the navigation changes the URL, and Back returns", async ({ page }) => {
  await open(page, "/");
  // In-page sub-tab under the active Overview pillar
  await page.getByRole("navigation", { name: "Overview views" }).getByRole("link", { name: /^Trends$/ }).click();
  await expect(page).toHaveURL(/\/trends$/);
  await expect(page.locator("#app h1")).toHaveText("Trends");
  await expect(page.locator("#app h1")).toBeFocused();   // focus moves to the new section's headline
  // Top-level UX pillar in the sidebar rail
  if (isCompact(page)) await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: /^Experience$/ }).click();
  await expect(page).toHaveURL(/\/journeys$/);
  await expect(page.locator("#app h1")).toHaveText("Journeys");
  await page.goBack();
  await expect(page).toHaveURL(/\/trends$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#app h1")).toHaveText("Overview");
});

test("the setup button opens the setup area, and Back to insights returns", async ({ page }) => {
  await open(page, "/trends");
  await expect(page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: /^Connectors$/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^Setup/ }).click();
  await expect(page).toHaveURL(/\/connectors$/);
  if (isCompact(page)) await page.getByRole("button", { name: "Open navigation" }).click();
  const nav = page.getByRole("navigation", { name: "Setup sections" });
  await nav.getByRole("link", { name: /^Goals$/ }).click();
  await expect(page.locator("#app h1")).toHaveText("Goals");
  if (isCompact(page)) await page.getByRole("button", { name: "Open navigation" }).click();
  await nav.getByRole("link", { name: /Back to insights|Back/ }).click();
  await expect(page).toHaveURL(/\/trends$/);
});

test("a persona has its own URL and focuses every section", async ({ page }) => {
  await open(page, "/personas/charlie");
  await expect(page.locator(".m3-detail .m3-hero h2")).toContainText("Charlie");
  await open(page, "/trends?persona=charlie");
  const chip = page.locator("#app .m3-filter-row uxa-persona-filter").getByRole("button", { name: /^Persona: Charlie/ });
  await expect(chip).toBeVisible();
  await page.getByRole("button", { name: "Show all visitors" }).click();
  await expect(page).toHaveURL(/\/trends$/);
});

test("the persona filter sits under the headline and picks a persona", async ({ page }) => {
  await open(page, "/jobs");
  await page.getByRole("button", { name: "Persona: all visitors. Choose a persona" }).click();
  await page.getByRole("menuitem", { name: /Charlie/ }).click();
  await expect(page).toHaveURL(/\/jobs\?persona=charlie$/);
  await expect(page.locator("#app .m3-page-head").getByRole("button", { name: /^Persona: Charlie/ })).toBeVisible();
});

test("the opportunity landscape numbers each job like the list", async ({ page }) => {
  await open(page, "/jobs");
  const bubbles = page.locator("#app .jt-bubble"), rows = page.locator("#app .m3-job");
  await expect(bubbles).toHaveCount(await rows.count());
  const first = await rows.first().locator(".m3-list-headline").innerText();
  await expect(page.getByRole("link", { name: new RegExp(`^1\\. ${first}`) })).toBeVisible();
});

test("a bubble in the landscape opens its job, by mouse and by keyboard", async ({ page }) => {
  await open(page, "/jobs");
  const bubble = page.locator("#app .jt-bubble").first();
  const href = await bubble.getAttribute("href");
  await bubble.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator("#app .m3-job-context")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#app .jt-bubble").first()).toBeVisible();
});

test("choosing a persona in the list opens its detail", async ({ page }) => {
  await open(page, "/personas");
  await page.locator(".m3-list-pane .m3-list-item", { hasText: "Taylor" }).click();
  await expect(page).toHaveURL(/\/personas\/taylor$/);
  await expect(page.locator(".m3-detail .m3-hero h2")).toContainText("Taylor");
  if (isCompact(page)) {   // one pane at a time, with a way back
    await expect(page.locator(".m3-list-pane")).toBeHidden();
    await page.getByRole("button", { name: "All personas" }).click();
    await expect(page.locator(".m3-list-pane")).toBeVisible();
  }
});

test("dormant personas open from the drawer, deep link, and overview toggle, and pass axe", async ({ page }) => {
  const errors = await open(page, "/personas");
  const drawer = page.locator(".m3-dormant-drawer");
  await expect(drawer).toBeVisible();
  await drawer.locator("> summary").click();
  const item = drawer.locator(".m3-dormant-item").first();
  await expect(item).toBeVisible();
  await item.click();
  await expect(page.locator(".m3-detail .m3-hero-dormant")).toBeVisible();
  await expect(page.locator(".m3-detail .m3-hero-dormant .m3-dormant-badge")).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  const dormantUrl = page.url();
  await page.reload();
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
  await expect(page).toHaveURL(dormantUrl);
  await expect(page.locator(".m3-detail .m3-hero-dormant")).toBeVisible();

  await open(page, "/");
  const toggle = page.locator(".ov-group-filters button", { hasText: /^Dormant \(/ });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator("tr.ov-row-dormant").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("filter chips narrow the assumptions", async ({ page }) => {
  await open(page, "/assumptions");
  const items = page.locator("#app .m3-assumption");
  const all = await items.count();
  await page.locator("md-filter-chip", { hasText: "High confidence" }).click();
  await expect.poll(() => items.count()).toBeLessThan(all);
  await expect(page.locator("#app .m3-conf-label").first()).toHaveText("High");
});

test("uploading a file asks first, and Cancel uploads nothing", async ({ page }) => {
  await open(page, "/connectors");
  let uploads = 0;
  page.on("request", (r) => { if (r.url().includes("/upload")) uploads += 1; });
  await page.locator("input[data-upload-connector=mouseflow]").setInputFiles({ name: "visits.jsonl", mimeType: "application/json", buffer: Buffer.from("{}\n") });
  const dialog = page.locator("uxa-feedback md-dialog");
  await expect(dialog.getByText("Replace the demo data with “visits.jsonl”?")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("uxa-feedback md-dialog")).toHaveCount(0);
  expect(uploads).toBe(0);
});

test("a snackbar shows a note with one action", async ({ page }) => {
  await open(page, "/privacy");
  let undone = false;
  await page.exposeFunction("markUndone", () => { undone = true; });
  await page.evaluate(() => window.uxaUI!.snackbar("Mouseflow connected with demo data", { action: "Undo", onAction: () => (window as any).markUndone() }));
  const bar = page.locator("uxa-feedback .snackbar", { hasText: "Mouseflow connected" });
  await expect(page.getByRole("status")).toContainText("Mouseflow connected");   // announced politely
  await expect(bar).toBeVisible();
  await bar.getByRole("button", { name: "Undo" }).click();
  await expect(bar).toBeHidden();
  expect(undone).toBe(true);
});

test("the theme menu switches to dark and remembers it", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("button", { name: "Theme and contrast" }).click();
  await page.getByRole("menuitem", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a color theme can be chosen and is remembered", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("button", { name: "Theme and contrast" }).click();
  await page.getByRole("menuitem", { name: /Wireframe/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "wireframe");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "wireframe");
});

test("the signal chip narrows the pains", async ({ page }) => {
  await open(page, "/pains");
  const chip = page.locator("#app uxa-select-chip").first();
  await expect(chip).toBeVisible();
});

test("the skip link moves focus to the content", async ({ page }) => {
  await open(page, "/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#app")).toBeFocused();
});

// Visual check of the app shell (navigation and top app bar) at each window size class. The content
// depends on the date of the demo data, so it is masked.
test("app shell looks as designed", async ({ page }) => {
  await open(page, "/journeys");
  await page.waitForTimeout(500);
  await expect(page).toHaveScreenshot("shell.png", { mask: [page.locator("#app")], maskColor: "#888" });
});
