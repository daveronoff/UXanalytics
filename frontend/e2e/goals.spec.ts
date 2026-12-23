// Goals: one list, a switch per goal for "key conversion", and a form per goal. The save is caught in the
// browser, so the shared test server keeps its goals.
import { expect, test } from "@playwright/test";

interface Goal { id: string; label: string; key: boolean; pages: string[]; events: string[] }

test("goals can be renamed, switched to a key conversion and added, and are saved as one list", async ({ page }) => {
  const sent: Goal[][] = [];
  await page.route(/\/api\/settings\/goals$/, async (route) => {
    if (route.request().method() !== "PUT") return route.fallback();
    sent.push(route.request().postDataJSON().goals);
    const now = await (await page.request.get("/api/settings/goals")).json();
    await route.fulfill({ json: { ...now, customised: true } });
  });
  await page.goto("/admin/goals");
  const order = page.locator("#goal-online_order_placed");
  await expect(order).toContainText("Finishes “Order products in the webshop”");
  await expect(page.locator("#goal-document_downloaded md-switch")).not.toHaveAttribute("selected", /.*/);

  await order.getByRole("button", { name: /^Online order placed/ }).click();
  await order.getByLabel("Name", { exact: true }).fill("Order received");
  await expect(order).toContainText("will use the new name");
  await page.locator("#goal-document_downloaded md-switch").click();

  await page.locator("#add-goal").click();
  const added = page.locator(".m3-goal-item").last();
  await expect(added.getByLabel("Name", { exact: true })).toBeFocused();
  await added.getByLabel("Name", { exact: true }).fill("Demo booked");
  await page.locator(".m3-save-bar md-filled-button").click();
  await expect(page.getByText("Add a page or an event that reaches “Demo booked”.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Add a page or an event that reaches “Demo booked”.")).toBeHidden();
  expect(sent).toHaveLength(0);

  const events = added.getByRole("combobox", { name: "Events of Demo booked" });
  await events.fill("book_demo_test");
  await events.press("Enter");
  await expect(added).toContainText("Event book_demo_test");
  await page.locator(".m3-save-bar md-filled-button").click();
  await expect.poll(() => sent.length).toBe(1);
  const by = Object.fromEntries(sent[0].map((g) => [g.label, g]));
  expect(by["Order received"]).toMatchObject({ id: "online_order_placed", key: true, events: ["conversion:purchase"] });
  expect(by["Document downloaded"].key).toBe(true);
  expect(by["Demo booked"]).toMatchObject({ key: false, pages: [], events: ["conversion:book_demo_test"] });
  await expect(page.locator(".m3-save-bar")).toHaveCount(0, { timeout: 40_000 });
});
