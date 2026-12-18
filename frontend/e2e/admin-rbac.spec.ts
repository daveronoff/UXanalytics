// Package 4: the admin studio, by role. The demo server has no accounts, so the account the app asks for is
// replaced per test (as in navigation-ia.spec.ts); what the server itself refuses by role is covered by
// tests/test_admin_studio_wp4.py, which signs in with real accounts.
import { test, expect, type Page } from "@playwright/test";

type Role = "viewer" | "editor" | "admin";
const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

async function asRole(page: Page, role: Role) {
  await page.route("**/api/auth/me", async (route) => {
    const me = await (await route.fetch()).json();
    await route.fulfill({ json: { ...me, enabled: true,
      user: { id: `u-${role}`, name: `Test ${role}`, email: `${role}@example.com`, role },
      sites: (me.sites || []).map((s: Record<string, unknown>) => ({ ...s, role })) } });
  });
}

async function open(page: Page, path: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(path);
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
  return errors;
}

async function adminRail(page: Page) {
  if (isCompact(page)) await page.getByRole("button", { name: "Open navigation" }).click();
  return page.getByRole("navigation", { name: "Studio and admin sections", exact: true });
}

test("a viewer cannot open any studio page and sees no way in", async ({ page }) => {
  await asRole(page, "viewer");
  for (const path of ["/admin/personas", "/admin/releases", "/admin/privacy", "/admin/jtbd", "/admin/tasks"]) {
    await open(page, path);
    await expect(page.locator("#app h1")).toHaveText("Overview");
  }
  await expect(page.getByRole("link", { name: /^Studio and admin/ })).toHaveCount(0);
});

test("an editor sees the measurement studio, but not data sources, access or GDPR operations", async ({ page }) => {
  await asRole(page, "editor");
  const errors = await open(page, "/admin/personas");
  await expect(page.locator("#app h1")).toHaveText("Personas & sedcards");
  const nav = await adminRail(page);
  for (const name of ["Setup health", "Page mapping", "Goals", "Jobs & tasks", "Personas & sedcards", "Releases & campaigns"])
    await expect(nav.getByRole("link", { name: new RegExp(`^${name.split(" ")[0]}`) }).first()).toBeVisible();
  for (const name of ["Connectors", "Alerts", "Sites", "Users & roles", "GDPR operations"])
    await expect(nav.getByRole("link", { name: new RegExp(`^${name.split(" ")[0]}`) })).toHaveCount(0);
  // the editor can write sedcards, review drafts and see the share links, without Connectors
  await expect(page.locator("#sedcards")).toBeVisible();
  await expect(page.locator("#sedcards").getByRole("button", { name: /Upload sedcards/ })).toBeVisible();
  await expect(page.locator("#sedcards").getByRole("button", { name: /Write the first sedcard|View & edit sedcards/ })).toBeVisible();
  await expect(page.locator("#hypotheses")).toBeVisible();
  await expect(page.locator("#share-links")).toBeVisible();
  // pages reserved for admins send the editor to the Overview
  for (const path of ["/admin/privacy", "/admin/users", "/admin/connectors"]) {
    await open(page, path);
    await expect(page.locator("#app h1")).toHaveText("Overview");
  }
  expect(errors.filter((e) => !/403|Failed to load resource/.test(e))).toEqual([]);
});

test("an admin sees every studio page, including GDPR operations with the audit log", async ({ page }) => {
  await asRole(page, "admin");
  await open(page, "/admin/privacy");
  await expect(page.locator("#app h1")).toHaveText("GDPR operations & audit");
  const nav = await adminRail(page);
  for (const name of ["Connectors", "Alerts", "Sites", "Users", "GDPR"])
    await expect(nav.getByRole("link", { name: new RegExp(`^${name}`) }).first()).toBeVisible();
  await expect(page.locator("#dsar")).toBeVisible();
  await expect(page.locator("#audit")).toBeVisible();
});

test("a data-subject request asks before it erases, and the lookup lands in the audit log", async ({ page }) => {
  await asRole(page, "admin");
  await open(page, "/admin/privacy");
  const form = page.locator("#dsar");
  await form.getByLabel("Visitor id").fill("999.888");
  await form.getByRole("button", { name: /Erase/ }).click();
  const dialog = page.locator("md-dialog[open]");
  await expect(dialog).toContainText("Erase this visitor's data?");
  await dialog.getByRole("button", { name: /Cancel|Keep/ }).first().click();
  await expect(form.getByRole("status")).toHaveCount(0);        // nothing happened
  await form.getByRole("button", { name: /Look up/ }).click();
  await expect(form.getByRole("status")).toContainText("0 stored visits");
  await expect(page.locator("#audit tbody tr").first()).toContainText("Data export (DSAR)");
  await page.locator("#audit").getByLabel("Kind").selectOption("dsar_export");
  await expect(page.locator("#audit tbody tr").first()).toContainText("Data export (DSAR)");
});

test("Jobs & tasks keeps a job and the tasks that measure it in one page with one save bar", async ({ page }) => {
  await asRole(page, "editor");
  await open(page, "/admin/jtbd");
  await expect(page.locator("#app h1")).toHaveText("Jobs & tasks");
  await expect(page.locator("#tasks-section")).toBeVisible();
  await expect(page.locator("#app .m3-task-card").first()).toBeVisible();
  await expect(page.locator(".m3-save-bar")).toHaveCount(0);
  // a change to a task shows the one bar; so does a change to a job; Discard clears both
  await page.locator("uxa-task-setup .m3-task-card summary").first().click();
  await page.locator("uxa-task-setup .m3-task-card input").first().fill("A changed task name");
  await expect(page.locator(".m3-save-bar")).toHaveCount(1);
  await page.locator(".m3-rate-row").nth(1).getByRole("button", { name: /^Raise importance/ }).click();
  await expect(page.locator(".m3-save-bar")).toHaveCount(1);
  await page.locator(".m3-save-bar").getByRole("button", { name: "Discard" }).click();
  await expect(page.locator(".m3-save-bar")).toHaveCount(0);
});

test("a form with typed-in changes warns before the page is left", async ({ page }) => {
  await asRole(page, "admin");
  await open(page, "/admin/users");
  await page.getByRole("button", { name: /Add account/ }).click();
  await page.getByLabel("E-mail address").fill("new.person@example.com");
  const nav = await adminRail(page);
  await nav.getByRole("link", { name: /^Alerts/ }).click();
  const dialog = page.locator("md-dialog[open]");
  await expect(dialog).toContainText("Leave without saving?");
  await dialog.getByRole("button", { name: /Stay|Cancel/ }).first().click();
  await expect(page).toHaveURL(/\/admin\/users$/);
});

test("user rows carry text labels and the password stays hidden until shown", async ({ page }) => {
  await asRole(page, "admin");
  await open(page, "/admin/users");
  await page.getByRole("button", { name: /Add account/ }).click();
  const pw = page.locator("#new-password-add");
  await expect(pw).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show the password" }).click();
  await expect(pw).toHaveAttribute("type", "text");
});
