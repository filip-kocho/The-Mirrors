import { test, expect } from "@playwright/test";
import { initialState } from "../../src/game/domain/engine";

test("choose bot players, pause automation, and hand off to a human", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Hero 1 controller").selectOption("bot");
  await page.getByRole("button", { name: /Enter the castle/ }).click();
  await page.getByRole("button", { name: "Pause bots", exact: true }).click();
  await expect(page.getByRole("button", { name: "Resume bots" })).toBeVisible();
  const before = await page.locator(".turn-number").textContent();
  await page.waitForTimeout(900);
  await expect(page.locator(".turn-number")).toHaveText(before!);
  await page.getByRole("button", { name: "Resume bots", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Pass to Elara" }),
  ).toBeVisible({ timeout: 30000 });
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("the-mirrors-save-v1")!),
  );
  expect(saved.players[0].controller).toBe("bot");
  expect(saved.players[0].room).not.toBe("Hall");
  expect(saved.active).toBe(1);
  await page.waitForTimeout(900);
  await expect(
    page.getByRole("heading", { name: "Pass to Elara" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /I am Elara/ }).click();
  await expect(page.locator(".turn-banner")).toContainText("Elara");
});

test("resume a saved bot game, hide its Secrets and allow human takeover", async ({
  page,
}) => {
  const s = initialState(["Rowan", "Elara"], "bot-resume-browser");
  s.players.forEach((p) => {
    p.controller = "bot";
  });
  const secret = s.decks.Secret.shift()!;
  s.players[0].secrets.push(secret);
  await page.goto("/");
  await page.evaluate(
    (state) =>
      localStorage.setItem("the-mirrors-save-v1", JSON.stringify(state)),
    s,
  );
  await page.getByRole("button", { name: "Resume saved expedition" }).click();
  await page.getByRole("button", { name: "Pause bots", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Inspect private Secret 1" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Take control of Rowan" }).click();
  await expect(
    page.getByRole("heading", { name: "Pass to Rowan" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /I am Rowan/ }).click();
  await expect(
    page.getByRole("button", { name: "Inspect private Secret 1" }),
  ).toBeEnabled();
  await expect(page.locator(".turn-banner")).toContainText("Rowan");
});
