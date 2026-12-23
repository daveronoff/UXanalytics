// Studio › Jobs: one list, one form per job, one save for both. The save is caught in the browser, so the shared
// test server keeps its jobs.
import { expect, test, type Page } from "@playwright/test";

interface Way { id: string; label: string; start: string[]; success_goals: string[]; steps: { label: string }[] }
interface Job { id: string; label: string; importance: number | null; ways: Way[]; [k: string]: unknown }
interface Body { jobs: Job[]; new_goals?: { label: string; key: boolean; events: string[] }[] }

/** answers a save like the server: new jobs get an id */
async function catchSaves(page: Page) {
  const sent: Body[] = [];
  let doc = await (await page.request.get("/api/settings/jobs")).json();
  await page.route(/\/api\/settings\/jobs$/, async (route) => {
    if (route.request().method() === "PUT") {
      const body: Body = route.request().postDataJSON();
      sent.push(body);
      const old = (id: string) => (doc.jobs as Job[]).find((x) => x.id === id) || { source: "custom", in_file: false };
      const slug = (s: string) => s.toLowerCase().replace(/\W+/g, "_");
      doc = { ...doc, customised: true, jobs: body.jobs.map((j) => ({ ...old(j.id), ...j, id: j.id || slug(j.label),
        ways: j.ways.map((w) => ({ ...w, id: w.id || slug(w.label || j.label), label: w.label || j.label, words: {}, used_by: [] })) })) };
    }
    await route.fulfill({ json: doc });
  });
  return { sent, doc: () => doc as { jobs: Job[] } };
}
const bar = (page: Page) => page.locator(".m3-save-bar");
const save = async (page: Page) => { await bar(page).locator("md-filled-button").click(); await expect(bar(page)).toHaveCount(0, { timeout: 40_000 }); };
const row = (page: Page, id: string) => page.locator(`#job-${id}`);

test("a rating in the list and a change in a job's form are saved together", async ({ page }) => {
  const api = await catchSaves(page), before = structuredClone(api.doc().jobs), was = before.find((j) => j.id === "find_job")!.importance ?? 5;
  await page.goto("/admin/jtbd");
  await expect(row(page, "order_online")).toContainText("Online order placed");
  await expect(bar(page)).toHaveCount(0);
  await row(page, "find_job").getByRole("button", { name: /^Raise importance/ }).click();
  await row(page, "order_online").getByRole("link").click();
  await expect(page).toHaveURL(/\/admin\/jtbd\/order_online$/);          // no "leave without saving?": the draft stays
  await page.locator("#job-name").fill("Order in the web shop");
  await expect(page.locator("#app h1")).toHaveText("Order in the web shop");
  await page.getByRole("button", { name: "Edit steps" }).click();
  await page.getByRole("button", { name: /^Remove step/ }).last().click();
  await save(page);
  expect(api.sent).toHaveLength(1);
  const now = Object.fromEntries(api.sent[0].jobs.map((j) => [j.id, j])), order = before.find((j) => j.id === "order_online")!;
  expect(now.find_job.importance).toBe(was + 1);
  expect(now.order_online.ways[0]).toMatchObject({ id: "order_online", label: "Order in the web shop", start: order.ways[0].start, success_goals: order.ways[0].success_goals });
  expect(now.order_online.ways[0].steps).toHaveLength(order.ways[0].steps.length - 1);
  for (const j of before.filter((x) => !["find_job", "order_online"].includes(x.id)))      // every other job is sent as it was
    expect(now[j.id]).toMatchObject({ label: j.label, importance: j.importance, situation: j.situation, outcome: j.outcome, dimension: j.dimension, roles: j.roles,
      ways: j.ways.map((w) => ({ id: w.id, label: w.label, start: w.start, success_goals: w.success_goals })) });
});

test("a new job can end on a goal created in its form", async ({ page }) => {
  const api = await catchSaves(page);
  await page.goto("/admin/jtbd");
  await page.locator("#add-job").click();
  await expect(page).toHaveURL(/\/admin\/jtbd\/new$/);
  await expect(bar(page)).toHaveCount(0);                                  // nothing typed yet, nothing to save
  await page.locator("#job-name").fill("Compare instruments");
  const start = page.getByRole("combobox", { name: "Starts on" });
  await start.fill("^/compare");
  await start.press("Enter");
  await page.getByRole("button", { name: "Create a goal" }).click();
  await page.locator("#new-goal-name").fill("Comparison saved");
  await page.locator("#use-goal").click();
  await expect(page.getByText("Add a page or an event that reaches it.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Add a page or an event that reaches it.")).toBeHidden();
  const event = page.getByRole("combobox", { name: "Or by an event" });
  await event.fill("save_compare_test");
  await event.press("Enter");
  await page.locator("#use-goal").click();
  await expect(page.locator(".m3-picked")).toContainText("Comparison saved");
  await save(page);
  await expect(page).toHaveURL(/\/admin\/jtbd\/compare_instruments$/);
  const sent = api.sent[0];
  expect(sent.new_goals).toEqual([{ label: "Comparison saved", key: false, pages: [], events: ["conversion:save_compare_test"] }]);
  expect(sent.jobs.at(-1)).toMatchObject({ id: "", label: "Compare instruments", ways: [{ start: ["^/compare"], success_goals: ["Comparison saved"] }] });
});

test("discard, an unknown job, and leaving with unsaved changes", async ({ page }) => {
  await catchSaves(page);
  await page.goto("/admin/jtbd/not_there");
  await expect(page.locator("#app h1")).toHaveText("Job not found");
  await page.goto("/admin/jtbd/order_online");
  await page.locator("#job-name").fill("Something else");
  await bar(page).getByRole("button", { name: "Discard" }).click();
  await expect(page.locator("#job-name")).toHaveValue("Order products in the webshop");
  await page.locator("#job-name").fill("Something else");
  await page.getByRole("link", { name: "Edit the goal Online order placed" }).click();
  const dialog = page.locator("md-dialog[open]");
  await expect(dialog).toContainText("Leave without saving?");
  await dialog.getByRole("button", { name: "Leave without saving" }).click();
  await expect(page).toHaveURL(/\/admin\/goals\/online_order_placed$/);
  await expect(page.locator("#goal-online_order_placed").getByLabel("Name", { exact: true })).toHaveValue("Online order placed");
});
