// Package 6: viewer, editor and admin with real sign-ins against a server that has accounts (port 8766, its own
// empty data dir). Unlike admin-rbac.spec.ts, nothing is mocked: the cookie comes from the login page.
import { test, expect, request as pwRequest, type APIRequestContext, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const BASE = `http://127.0.0.1:${process.env.UXA_E2E_AUTH_PORT || 8766}`;
const PW = "e2e-password-123456";
const ACCOUNTS = {
  admin: { email: "admin@e2e.test", password: "e2e-admin-password-1" },
  editor: { email: "editor@e2e.test", password: PW },
  viewer: { email: "viewer@e2e.test", password: PW },
  viewer2: { email: "viewer2@e2e.test", password: PW },
} as const;
type Who = keyof typeof ACCOUNTS;

test.use({ baseURL: BASE });
test.describe.configure({ mode: "serial" });

const apiAs = async (who: Who): Promise<APIRequestContext> => {
  const ctx = await pwRequest.newContext({ baseURL: BASE });
  const r = await ctx.post("/api/auth/login", { data: ACCOUNTS[who] });
  expect(r.status(), `sign in as ${who}`).toBe(200);
  return ctx;
};

test.beforeAll(async () => {
  const admin = await apiAs("admin");
  for (const [who, role] of [["editor", "editor"], ["viewer", "viewer"], ["viewer2", "viewer"]] as const) {
    const r = await admin.post("/api/users", { data: { email: ACCOUNTS[who].email, name: who, role, password: PW } });
    expect([200, 400]).toContain(r.status());     // 400: the account is left from an earlier run
  }
  await admin.dispose();
});

async function signIn(page: Page, who: Who) {
  await page.goto("/login");
  await page.getByLabel("E-mail address").fill(ACCOUNTS[who].email);
  await page.getByLabel("Password").fill(ACCOUNTS[who].password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("#app h1.m3-headline")).toBeVisible();
}

test("without signing in, the app sends everyone to the login page", async ({ page }) => {
  await page.goto("/jobs");
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/admin/users");
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/personas")).status()).toBe(401);
});

test("a wrong password is refused with a message", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("E-mail address").fill(ACCOUNTS.viewer.email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("#err")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("a viewer signs in, reads the Insights and has no way into the admin area", async ({ page }) => {
  await signIn(page, "viewer");
  await expect(page.getByRole("link", { name: /^Studio and admin/ })).toHaveCount(0);
  for (const path of ["/admin", "/admin/goals", "/admin/personas", "/admin/users", "/admin/connectors", "/admin/privacy"]) {
    await page.goto(path);
    await expect(page.locator("#app h1.m3-headline")).toHaveText("Overview");
  }
  // the server refuses too, whatever the page shows
  for (const [method, url] of [["get", "/api/users"], ["get", "/api/share-links"], ["get", "/api/hypotheses/accepted"]] as const)
    expect((await page.request[method](url)).status(), url).toBe(403);
  expect((await page.request.post("/api/users", { data: { email: "x@e2e.test", role: "admin", password: PW } })).status()).toBe(403);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

test("an editor reaches the studio but not users, connectors or GDPR operations", async ({ page }) => {
  await signIn(page, "editor");
  await page.goto("/admin/goals");
  await expect(page.locator("#app h1.m3-headline")).toHaveText("Goals");
  await page.goto("/admin/personas");
  await expect(page.locator("#app h1.m3-headline")).toHaveText("Personas & sedcards");
  for (const path of ["/admin/users", "/admin/connectors", "/admin/privacy"]) {
    await page.goto(path);
    await expect(page.locator("#app h1.m3-headline")).toHaveText("Overview");
  }
  expect((await page.request.get("/api/share-links")).status()).toBe(200);
  expect((await page.request.get("/api/users")).status()).toBe(403);
});

test("an admin reaches users, connectors and GDPR operations", async ({ page }) => {
  await signIn(page, "admin");
  for (const [path, title] of [["/admin/users", /Users/], ["/admin/connectors", /Connectors/], ["/admin/privacy", /GDPR operations/]] as const) {
    await page.goto(path);
    await expect(page.locator("#app h1.m3-headline")).toHaveText(title);
  }
  expect((await page.request.get("/api/users")).status()).toBe(200);
});

test("share links: a viewer makes one and revokes it, may not revoke another's, editors and admins revoke any", async ({ page }) => {
  const viewer = await apiAs("viewer"), viewer2 = await apiAs("viewer2"), editor = await apiAs("editor"), admin = await apiAs("admin");
  const pid: string = (await (await viewer.get("/api/personas")).json())[0]?.id
    ?? (await (await viewer.get("/api/personas")).json()).personas[0].id;
  const make = async (ctx: APIRequestContext): Promise<string> => {
    const r = await ctx.post(`/api/personas/${pid}/share-links`, { data: { fresh: true } });
    expect(r.status()).toBe(200);
    return (await r.json()).token;
  };
  const revoke = (ctx: APIRequestContext, t: string) => ctx.delete(`/api/personas/${pid}/share-links/${t}`);

  const own = await make(viewer);
  expect((await revoke(viewer, own)).status()).toBe(200);
  expect((await page.request.get(`/api/public/share/${own}`)).status()).toBe(404);

  const others = await make(editor);
  const r403 = await revoke(viewer, others);
  expect(r403.status()).toBe(403);
  expect((await page.request.get(`/api/public/share/${others}`)).status()).toBe(200);   // still alive
  const viewers = await make(viewer);
  expect((await revoke(viewer2, viewers)).status()).toBe(403);
  expect((await revoke(editor, viewers)).status()).toBe(200);
  expect((await revoke(admin, others)).status()).toBe(200);
  expect((await revoke(admin, others)).status()).toBe(404);
  for (const c of [viewer, viewer2, editor, admin]) await c.dispose();
});

{
  test("the public persona brief opens without signing in and passes axe (own light styling)", async ({ page }) => {
    const admin = await apiAs("admin");
    const body = await (await admin.get("/api/personas")).json();
    const pid: string = (body.personas ?? body)[0].id;
    const token: string = (await (await admin.post(`/api/personas/${pid}/share-links`, { data: { fresh: true } })).json()).token;
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/share/p/${token}`);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.locator("h1").first()).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
    expect((await admin.delete(`/api/personas/${pid}/share-links/${token}`)).status()).toBe(200);
    expect((await admin.get(`/api/public/share/${token}`)).status()).toBe(404);
    await page.goto(`/share/p/${token}`);
    await expect(page.locator("body")).toContainText(/invalid or has been revoked/i);
    await admin.dispose();
  });
}
