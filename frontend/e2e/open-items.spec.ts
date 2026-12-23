// Open items left over from the app review: layout sync on resize, no sideways scroll on phones,
// the organisations sort switch and a visible error when logged events can't load.
import { test, expect } from "@playwright/test";

async function ready(page: import("@playwright/test").Page, path: string) {
  await page.goto(path);
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
}

test("pages never scroll sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/trends", "/trends/impact", "/traffic", "/traffic/channels", "/pains", "/personas", "/journeys", "/jobs"]) {
    await ready(page, path);
    await page.waitForTimeout(300);
    const w = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(w.scroll, `${path} scrolls sideways`).toBeLessThanOrEqual(w.client);
  }
});

test("growing the window from phone to desktop keeps the rail and the content apart", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page, "/trends");
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(() => page.evaluate(() => {
    const s = document.querySelector("uxa-app-shell") as any;
    const body = s.shadowRoot.querySelector(".body") as HTMLElement;
    const rail = s.shadowRoot.querySelector("uxa-nav-rail") as HTMLElement;
    return { mode: body.dataset.rail, gap: body.getBoundingClientRect().left - rail.getBoundingClientRect().right };
  })).toMatchObject({ mode: expect.stringMatching(/expanded|collapsed/), gap: expect.any(Number) });
  const gap = await page.evaluate(() => {
    const s = document.querySelector("uxa-app-shell") as any;
    return s.shadowRoot.querySelector(".body").getBoundingClientRect().left - s.shadowRoot.querySelector("uxa-nav-rail").getBoundingClientRect().right;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => (document.querySelector("uxa-app-shell") as any).shadowRoot.querySelector(".body").dataset.rail)).toBe("modal");
});

test("logged events that fail to load show an error with a retry, not 'No events logged yet'", async ({ page }) => {
  let fail = true;
  await page.route("**/api/events", (route) => (fail ? route.fulfill({ status: 500, json: { detail: "boom" } }) : route.continue()));
  await ready(page, "/traffic/channels");
  await expect(page.getByText("Could not load the logged events")).toBeVisible();
  await expect(page.getByText("No events logged yet")).toHaveCount(0);
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Could not load the logged events")).toHaveCount(0);
});

test("releases are logged in Studio only; the Insights page is read-only and points there", async ({ page }) => {
  await ready(page, "/trends/impact");
  await expect(page.getByRole("button", { name: /Log an event/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Change name or dates|Choose tasks and pages|Remove/ })).toHaveCount(0);
  await ready(page, "/admin/releases");
  await expect(page.getByRole("button", { name: /Log an event/ })).toBeVisible();
});

/** the Audience button and its grouped menu */
async function pickResearchers(page: Page) {
  await page.getByRole("button", { name: /^Audience: / }).click();
  await page.getByRole("menuitem", { name: /Researchers \(group\)/ }).click();
}

test("a persona group can be chosen as the focus (a journey for Researchers, not one persona)", async ({ page }) => {
  await ready(page, "/journeys");
  await pickResearchers(page);
  await expect(page).toHaveURL(/persona=group%3Aresearch/);
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
});

test("Share brief is offered on the Overview list, on Journeys (persona or group) and on a group page", async ({ page }) => {
  await ready(page, "/");
  await expect(page.getByRole("button", { name: /^Share .*'s brief$/ }).first()).toBeVisible();
  await page.getByRole("button", { name: /^Share .*'s brief$/ }).first().click();
  await expect(page.locator("uxa-persona-share-dialog").getByText(/manager brief/)).toBeVisible();
  await expect(page.locator("uxa-persona-share-dialog input[aria-label='Public share link']")).toHaveValue(/\/share\/p\//);
  await page.keyboard.press("Escape");

  await ready(page, "/journeys");
  await expect(page.getByRole("button", { name: "Share brief" })).toHaveCount(0);   // all visitors: nothing to share
  await pickResearchers(page);
  await page.getByRole("button", { name: "Share brief" }).click();
  const url = await page.locator("uxa-persona-share-dialog input[aria-label='Public share link']").inputValue();
  expect(url).toContain("/share/p/");
  const brief = await page.context().newPage();
  await brief.goto(url);
  await expect(brief.getByText("Persona group", { exact: true })).toBeVisible();
  await expect(brief.getByText("Researchers").first()).toBeVisible();
});

test("Journey brief: Journeys offers it for a persona or group, and the page shows a micro persona and every stage", async ({ page }) => {
  await ready(page, "/journeys");
  await expect(page.getByRole("button", { name: "Journey brief" })).toHaveCount(0);   // all visitors: no persona to describe
  await pickResearchers(page);
  await page.getByRole("button", { name: "Journey brief" }).click();
  const dialog = page.locator("uxa-persona-share-dialog");
  await expect(dialog.getByText(/journey brief/)).toBeVisible();
  const url = await dialog.locator("input[aria-label='Public share link']").inputValue();
  expect(url).toContain("/share/j/");
  const brief = await page.context().newPage();
  await brief.goto(url);
  await expect(brief.getByRole("heading", { name: /How Researchers moves through the site/ })).toBeVisible();
  await expect(brief.getByLabel("Micro persona")).toBeVisible();
  await expect(brief.getByRole("columnheader", { name: "Stage" })).toBeVisible();
  await expect(brief.getByRole("rowheader", { name: "How it feels" })).toBeVisible();
  await expect(brief.getByText("Where to act first")).toBeVisible();
});
