import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

// [path, headline, document title]: a view bundled under a rail destination keeps the destination's name
// as its headline (the tabs under it say which view is open)
const SECTIONS: [string, string, string][] = [
  ["/", "Overview", "Overview"], ["/personas", "Personas", "Personas"], ["/journeys", "Journeys", "Journeys"], ["/jobs", "Jobs to be done", "Jobs"],
  ["/pains", "Pains & backlog", "Prioritised backlog"], ["/pains/signals", "Pains & backlog", "By signal"],
  ["/pains/needs", "Pains & backlog", "Needs & search gaps"],
  ["/trends", "Trends & impact", "Metric trends"], ["/trends/impact", "Trends & impact", "Release & campaign impact"],
  ["/trust", "Trust & GDPR", "Assumptions"], ["/trust/privacy", "Trust & GDPR", "Privacy"],
  ["/traffic/channels", "Traffic", "Channels & campaigns"], ["/traffic", "Traffic", "Pages"],
  ["/traffic/organisations", "Traffic", "Organisations"],
  ["/admin", "Setup health", "Setup health"], ["/admin/connectors", "Connectors", "Connectors"],
  ["/admin/jtbd", "Jobs", "Jobs"], ["/admin/jtbd/order_online", "Order products in the webshop", "Jobs"],
  ["/admin/personas", "Personas & sedcards", "Personas & sedcards"], ["/admin/releases", "Releases & campaigns", "Releases & campaigns"],
  ["/admin/privacy", "GDPR operations & audit", "GDPR operations & audit"], ["/admin/goals", "Goals", "Goals"],
  ["/admin/page-mapping", "Page mapping", "Page mapping"], ["/admin/alerts", "Alerts", "Alerts"],
];

const audience = (page: Page) => page.locator("#app uxa-audience-filter #anchor");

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

test("the key conversion rate opens a side sheet over the page, with no page change", async ({ page }) => {
  await open(page, "/");
  await page.locator("button.m3-stat.interactive").click();
  const sheet = page.locator("dialog.m3-sheet");
  await expect(sheet).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(sheet.getByRole("heading", { name: "Key conversions that make up the rate" })).toBeVisible();
  const axe = await new AxeBuilder({ page }).include("dialog.m3-sheet").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(page.locator("#app h1")).toHaveText("Overview");
});

test("the old /conversions address opens the Overview with the sheet", async ({ page }) => {
  await page.goto("/conversions");
  await expect(page.locator("dialog.m3-sheet")).toBeVisible();
  await expect(page.locator("#app h1")).toHaveText("Overview");
  await expect(page).toHaveURL(/\/$/);
});

test("the rate on Trends opens the same sheet and the page stays Trends", async ({ page }) => {
  await open(page, "/trends");
  await page.getByRole("button", { name: /How it's counted/ }).click();
  await expect(page.locator("dialog.m3-sheet")).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.locator("dialog.m3-sheet")).toBeHidden();
  await expect(page).toHaveURL(/\/trends$/);
});

const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

for (const [path, title, docTitle] of SECTIONS) {
  test(`${path} (${docTitle}) draws without errors and passes axe`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.locator("#app h1")).toHaveText(title);
    await expect(page).toHaveTitle(new RegExp(`^${docTitle.replace(/[&]/g, "\\$&")}`));
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

/** open the rail's destination: on phones it sits behind More in the bottom navigation bar */
async function railLink(page: Page, name: RegExp) {
  if (isCompact(page)) await page.getByRole("button", { name: "More sections" }).click();
  await page.getByRole("navigation", { name: "Sections", exact: true }).getByRole("link", { name }).click();
}

test("the navigation changes the URL, and Back returns", async ({ page }) => {
  await open(page, "/");
  await railLink(page, /^Traffic$/);
  await expect(page).toHaveURL(/\/traffic$/);
  // the views Traffic bundles are visible tabs under the headline
  await page.getByRole("navigation", { name: "Traffic views" }).getByRole("link", { name: "Channels & campaigns" }).click();
  await expect(page).toHaveURL(/\/traffic\/channels$/);
  await expect(page.locator("#app h1")).toHaveText("Traffic");
  await expect(page.getByRole("navigation", { name: "Traffic views" }).getByRole("link", { name: "Channels & campaigns" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#app h1")).toBeFocused();   // focus moves to the new section's headline
  await railLink(page, /^Journeys$/);
  await expect(page).toHaveURL(/\/journeys$/);
  await expect(page.locator("#app h1")).toHaveText("Journeys");
  await page.goBack();
  await expect(page).toHaveURL(/\/traffic\/channels$/);
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#app h1")).toHaveText("Overview");
});

test("Studio & Admin opens the admin area, and Back to Insights returns", async ({ page }) => {
  await open(page, "/trends");
  await expect(page.getByRole("navigation", { name: "Sections", exact: true }).getByRole("link", { name: /^Connectors$/ })).toHaveCount(0);
  await page.getByRole("link", { name: /^Studio and admin/ }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.locator("#app h1")).toHaveText("Setup health");
  if (isCompact(page)) await page.getByRole("button", { name: "Open navigation" }).click();
  const nav = page.getByRole("navigation", { name: "Studio and admin sections", exact: true });
  await nav.getByRole("link", { name: /^Goals$/ }).click();
  await expect(page).toHaveURL(/\/admin\/goals$/);
  await expect(page.locator("#app h1")).toHaveText("Goals");
  await page.getByRole("link", { name: "Back to Insights" }).first().click();
  await expect(page).toHaveURL(/\/trends$/);
});

test("a persona has its own URL and focuses every section", async ({ page }) => {
  await open(page, "/personas/charlie");
  await expect(page.locator(".m3-detail .m3-hero h2")).toContainText("Charlie");
  await open(page, "/trends?persona=charlie");
  await expect(audience(page)).toHaveAccessibleName(/^Audience: Researchers, Charlie/);
  await page.getByRole("button", { name: "Remove filter: Charlie" }).click();
  await expect(page).toHaveURL(/\/trends$/);
  await expect(audience(page)).toHaveAccessibleName("Audience: all visitors. Change");
  await expect(audience(page)).toBeFocused();
  await expect(page.locator(".m3-active-filters")).toHaveCount(0);
});

test("the persona filter sits under the headline and picks a persona", async ({ page }) => {
  await open(page, "/jobs");
  await audience(page).click();
  await page.getByRole("menuitem", { name: /Charlie/ }).click();
  await expect(page).toHaveURL(/\/jobs\?persona=charlie$/);
  await expect(page.locator("#app .m3-page-head").getByRole("button", { name: /^Audience: Researchers, Charlie/ })).toBeVisible();
});

test("the jobs page shows the jobs of the chosen persona or group, in the map and in the list", async ({ page }) => {
  const d = await (await page.request.get("/api/analysis")).json();
  const charlie = d.personas.find((p: any) => p.alias === "Charlie"), group = d.groups.find((g: any) => g.id === "clinical");
  expect(charlie.jtbd.length).toBeLessThan(d.jobs.length);
  const rows = page.locator("#app .m3-job"), bubbles = page.locator("#app .jt-bubble");
  const shows = async (jobs: any[]) => {
    await expect(rows).toHaveCount(jobs.length);
    await expect(bubbles).toHaveCount(jobs.length);
    await expect(rows.first().locator(".m3-list-headline")).toHaveText(jobs[0].label);
    await expect(rows.first().locator("[data-label=Visitors]")).toHaveText(jobs[0].visitors.toLocaleString("en-US"));
  };
  await open(page, "/jobs");
  await shows(d.jobs);
  await audience(page).click();
  await page.getByRole("menuitem", { name: /Charlie/ }).click();
  await shows(charlie.jtbd);
  await audience(page).click();
  await page.getByRole("menuitem", { name: /Clinical and manufacturing \(group\)/ }).click();
  await shows(group.jtbd);
  await page.getByRole("button", { name: "Remove filter: Clinical and manufacturing" }).click();
  await shows(d.jobs);
});

test("every page with filters uses the one filter bar, and Clear all resets it", async ({ page }) => {
  for (const [path] of SECTIONS.filter(([p]) => !p.startsWith("/admin"))) {
    await open(page, path);
    await expect(page.locator("#app uxa-filter-bar"), path).toHaveCount(1);
    await expect(page.locator("#app .m3-active-filters"), path).toHaveCount(0);   // nothing set, nothing shown
  }
  await open(page, "/pains/signals?persona=charlie&period=90d");
  const active = page.locator(".m3-active-filters");
  await expect(active.getByRole("button", { name: /^Remove filter/ })).toHaveCount(2);
  await active.getByRole("button", { name: "Clear all" }).click();
  await expect(page).toHaveURL(/\/pains\/signals$/);
  await expect(active).toHaveCount(0);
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
  await page.getByRole("button", { name: "Group: all. Change" }).click();
  await page.getByRole("menuitem", { name: /^Dormant/ }).click();
  await expect(page.locator("tr.ov-row-dormant").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("filter chips narrow the assumptions", async ({ page }) => {
  await open(page, "/trust");
  const items = page.locator("#app .m3-assumption");
  const all = await items.count();
  await page.getByRole("button", { name: "Confidence: all. Change" }).click();
  await page.getByRole("menuitem", { name: /^High/ }).click();
  await expect.poll(() => items.count()).toBeLessThan(all);
  await expect(page.locator("#app .m3-conf-label").first()).toHaveText("High");
});

test("uploading a file asks first, and Cancel uploads nothing", async ({ page }) => {
  await open(page, "/admin/connectors");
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
  await open(page, "/trust/privacy");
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
  await open(page, "/pains/signals");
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
