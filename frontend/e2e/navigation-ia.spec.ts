// Package 2: the new information architecture. Insights has 7 destinations plus Trust & GDPR, bundled
// views are visible tabs, the admin area lives under /admin, and a viewer sees nothing of it.
import { test, expect, type Page } from "@playwright/test";

const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

async function open(page: Page, path: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(path);
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
  return errors;
}

/** sign in as a viewer: the demo server has no accounts, so the account the app asks for is replaced */
async function asViewer(page: Page) {
  await page.route("**/api/auth/me", async (route) => {
    const me = await (await route.fetch()).json();
    await route.fulfill({ json: { ...me, enabled: true,
      user: { id: "u-viewer", name: "Vera Viewer", email: "vera@example.com", role: "viewer" },
      sites: (me.sites || []).map((s: Record<string, unknown>) => ({ ...s, role: "viewer" })) } });
  });
}

async function openRail(page: Page) {
  if (isCompact(page)) await page.getByRole("button", { name: "More sections" }).click();
  return page.getByRole("navigation", { name: "Sections", exact: true });
}

test("the rail shows the 7 Insights destinations and Trust & GDPR, with no hidden headline switcher", async ({ page }) => {
  await open(page, "/");
  const rail = await openRail(page);
  for (const name of ["Overview", "Trends & impact", "Traffic", "Personas", "Journeys", "Jobs to be done", "Pains & backlog", "Trust & GDPR"])
    await expect(rail.getByRole("link", { name: new RegExp(`^${name}$`) })).toHaveCount(1);
  await expect(rail.locator("a.item")).toHaveCount(8);   // besides the logo, which also opens the Overview
  await expect(page.locator(".m3-head-switcher")).toHaveCount(0);
});

test("on phones the bottom bar holds Overview, Personas, Jobs and Pains, and More opens the rest", async ({ page }) => {
  test.skip(!isCompact(page), "phones only");
  await open(page, "/");
  const bar = page.getByRole("navigation", { name: "Main sections" });
  await expect(bar.getByRole("link")).toHaveText(["Overview", "Personas", "Jobs", "Pains"]);
  await bar.getByRole("link", { name: "Pains" }).click();
  await expect(page).toHaveURL(/\/pains$/);
  await expect(bar.getByRole("link", { name: "Pains" })).toHaveAttribute("aria-current", "page");
  await bar.getByRole("button", { name: "More sections" }).click();
  await page.getByRole("navigation", { name: "Sections", exact: true }).getByRole("link", { name: /^Trust & GDPR$/ }).click();
  await expect(page).toHaveURL(/\/trust$/);
  await expect(bar.getByRole("button", { name: "More sections" })).toHaveAttribute("aria-current", "page");
});

test("bundled views are tabs under the headline, within two clicks", async ({ page }) => {
  for (const [path, nav, tabs] of [
    ["/trends", "Trends & impact views", ["Metric trends", "Release & campaign impact"]],
    ["/traffic", "Traffic views", ["Pages", "Channels & campaigns", "Organisations (B2B)"]],
    ["/pains", "Pains & backlog views", ["Prioritised backlog", "By signal", "Needs & search gaps"]],
    ["/trust", "Trust & GDPR views", ["Assumptions & confidence", "Privacy & k-anonymity"]],
  ] as [string, string, string[]][]) {
    await open(page, path);
    const n = page.getByRole("navigation", { name: nav });
    await expect(n.getByRole("link")).toHaveText(tabs);
    await expect(n.getByRole("link", { name: tabs[0] })).toHaveAttribute("aria-current", "page");
    await n.getByRole("link", { name: tabs[1] }).click();
    await expect(n.getByRole("link", { name: tabs[1] })).toHaveAttribute("aria-current", "page");
  }
});

test("a job's page has a breadcrumb back to the jobs", async ({ page }) => {
  await open(page, "/jobs/procurement_order");
  const crumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumb).toContainText("Order through procurement");
  await crumb.getByRole("link", { name: "Jobs to be done" }).click();
  await expect(page).toHaveURL(/\/jobs$/);
});

test("old setup URLs open their page in the admin area", async ({ page }) => {
  for (const [old, now, title] of [["/connectors", "/admin/connectors", "Connectors"], ["/jtbd-setup", "/admin/jtbd", "Jobs"],
    ["/tasks-setup/procurement_order", "/admin/jtbd/procurement_order", "Order through procurement"], ["/admin/tasks", "/admin/jtbd", "Jobs"], ["/tracker", "/admin", "Setup health"]]) {
    await open(page, old);
    await expect(page).toHaveURL(new RegExp(`${now.replace(/\//g, "\\/")}$`));
    await expect(page.locator("#app h1")).toHaveText(title);
  }
});

test("the admin area has its own bar and grouped navigation", async ({ page }) => {
  await open(page, "/admin");
  await expect(page.locator("#app h1")).toHaveText("Setup health");
  await expect(page.locator("#app [data-check]").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Insights" }).first()).toBeVisible();
  if (isCompact(page)) await page.getByRole("button", { name: "Open navigation" }).click();
  const nav = page.getByRole("navigation", { name: "Studio and admin sections", exact: true });
  for (const name of ["Setup health", "Jobs", "Goals", "Page mapping", "Personas & sedcards", "Releases & campaigns", "Connectors", "Alerts", "Sites", "Users & roles", "GDPR operations & audit"])
    await expect(nav.getByRole("link", { name: new RegExp(`^${name.split(" ")[0]}`) }).first()).toBeVisible();
  await expect(nav.getByRole("link", { name: /Issue tracker/ })).toHaveCount(0);
  // the group names stay visible at every width where the rail is shown
  if (!isCompact(page)) await expect(nav.getByRole("heading", { name: /Studio|Measurement studio/ })).toBeVisible();
});

for (const path of ["/", "/jobs", "/journeys", "/pains"]) {
  test(`evidence, period and persona are reachable on ${path} at this width`, async ({ page }) => {
    await open(page, path);
    const ev = page.locator("uxa-evidence-button button");
    await expect(ev).toBeVisible();
    await ev.click();
    await expect(page.getByRole("dialog", { name: "Evidence markers" })).toContainText("Measured");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Evidence markers" })).toHaveCount(0);
    await expect(page.locator("#app uxa-period-filter")).toBeVisible();
    // the Audience button, or "Site-wide" where the numbers don't change with the persona
    await expect(page.locator("#app uxa-audience-filter, #app uxa-scope-badge").first()).toBeVisible();
  });
}

test("a viewer sees no Studio & Admin entry, no setup banners and no links into locked pages", async ({ page }) => {
  await asViewer(page);
  for (const path of ["/", "/trends", "/trends/impact", "/traffic", "/traffic/channels", "/traffic/organisations", "/personas", "/journeys", "/jobs", "/jobs/procurement_order",
    "/pains", "/pains/signals", "/pains/needs", "/trust", "/trust/privacy", "/conversions"]) {
    await open(page, path);
    await expect(page.getByRole("link", { name: /^Studio and admin/ })).toHaveCount(0);
    await expect(page.locator("#app .m3-studio-link")).toHaveCount(0);
    await expect(page.locator("#app [data-uxa-notice]")).toHaveCount(0);
    const locked = await page.locator("#app").evaluate((el) => [...el.querySelectorAll("a[href], [data-tab-link]")]
      .map((a) => (a as HTMLElement).dataset.tabLink || a.getAttribute("href") || "")
      .filter((h) => /^\/admin|^(connectors|goals|page-mapping|jtbd-setup|tasks-setup|personas-setup|releases-setup|privacy-ops|sites|users|alerts|tracker|admin)$/.test(h)));
    expect(locked, path).toEqual([]);
  }
  // and an admin URL sends a viewer back to the Overview
  await open(page, "/admin/goals");
  await expect(page.locator("#app h1")).toHaveText("Overview");
});

test("old URLs of merged views open the matching tab", async ({ page }) => {
  for (const [old, now] of [["/pages", "/traffic"], ["/marketing", "/traffic/channels"], ["/orgs", "/traffic/organisations"],
    ["/releases", "/trends/impact"], ["/assumptions", "/trust"], ["/privacy", "/trust/privacy"], ["/backlog", "/pains"]]) {
    await open(page, old);
    await expect(page).toHaveURL(new RegExp(`${now.replace(/\//g, "\\/")}$`));
  }
});
