// Jobs & tasks saves two lists from one page. Neither may write back an old copy of the other.
// The settings API is faked in the browser, so the shared test server keeps its own settings.
import { expect, test, type Page } from "@playwright/test";

const ID = "order_online";
interface Item { id: string; label: string; importance: number | null; [k: string]: unknown }

/** Serve jobs and tasks from memory, behaving like the server: a task's name follows into its job, a task sent
 *  without `importance` keeps the current one, and a new task brings a job of its own. */
async function fakeSettings(page: Page) {
  const read = async (what: string) => (await page.request.get(`/api/settings/${what}`)).json();
  const jobs = await read("jtbd"), tasks = await read("tasks"), puts: { url: string; body: Record<string, Item[]> }[] = [];
  const job = (id: string) => (jobs.jobs as Item[]).find((j) => j.id === id);
  await page.route(/\/api\/settings\/(jtbd|tasks)$/, async (route) => {
    const isTasks = route.request().url().endsWith("tasks");
    if (route.request().method() === "PUT") {
      const body = route.request().postDataJSON();
      puts.push({ url: isTasks ? "tasks" : "jtbd", body });
      if (isTasks) for (const t of body.tasks as Item[]) {
        const id = t.id || "compare_instruments", cur = (tasks.tasks as Item[]).find((x) => x.id === id);
        if (cur) Object.assign(cur, t); else tasks.tasks.push({ ...t, id, in_file: false });
        if (job(id)) Object.assign(job(id)!, { label: t.label, ...("importance" in t ? { importance: t.importance } : {}) });
        else jobs.jobs.push({ ...jobs.jobs[0], id, label: t.label, task_ids: [id], source: "custom", in_file: false });
      } else for (const j of body.jobs as Item[]) if (job(j.id)) Object.assign(job(j.id)!, j);
    }
    await route.fulfill({ json: isTasks ? tasks : jobs });
  });
  return { puts, job };
}

const save = async (page: Page) => {
  await page.locator(".m3-save-bar md-filled-button").click();
  await expect(page.locator(".m3-save-bar")).toHaveCount(0, { timeout: 40_000 });
};

test.beforeEach(({}, info) => { test.skip(info.project.name !== "expanded", "one window size is enough"); });

test("saving a task does not undo a rating saved just before", async ({ page }) => {
  const api = await fakeSettings(page), rated = (api.job(ID)!.importance ?? 5) - 1;
  await page.goto("/admin/jtbd");
  await page.locator(`#job-${ID} > summary`).click();
  await page.locator(`#job-${ID} .m3-stepper md-icon-button`).first().click();
  await save(page);
  await page.locator(`#task-${ID} > summary`).click();
  await page.locator(`#task-${ID} input`).first().fill("Order in the web shop");
  await save(page);
  expect(api.job(ID)!.importance).toBe(rated);
  // the job card shows the new name and the rating without a reload
  await expect(page.locator(`#job-${ID} > summary`)).toContainText("Order in the web shop");
  await expect(page.locator(`#job-${ID} .m3-stepper input`)).toHaveValue(String(rated));
});

test("a new task and a changed job can be saved together", async ({ page }) => {
  const api = await fakeSettings(page);
  await page.goto("/admin/jtbd");
  await page.locator(`#job-${ID} > summary`).click();
  await page.locator(`#job-${ID} .m3-stepper md-icon-button`).first().click();
  await page.getByText("Add a task", { exact: true }).click();
  await page.locator("uxa-task-setup .m3-task-card").last().locator("input").first().fill("Compare instruments");
  await save(page);
  const sent = api.puts.filter((p) => p.url === "jtbd").at(-1)!.body.jobs.map((j) => j.id);
  expect(api.puts.map((p) => p.url)).toEqual(["tasks", "jtbd"]);
  expect(sent).toContain(ID);
  expect(sent).toContain("compare_instruments");   // a custom job left out would delete the new task
});
