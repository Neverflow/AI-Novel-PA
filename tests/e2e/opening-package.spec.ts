import { expect, test } from "@playwright/test";

test("user creates an opening package job", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "中文网文 AI 开书包生成平台" })).toBeVisible();

  await page.getByRole("link", { name: "新建开书包" }).first().click();
  await page.getByLabel("创意").fill("旧城神明来信，少年靠改命升级，目标是番茄爽文读者。");
  await page.getByLabel("目标平台").fill("番茄");
  await page.getByLabel("题材").fill("都市异能");
  await page.getByLabel("语气").fill("爽文");
  await page.getByRole("button", { name: "创建任务" }).click();

  await expect(page.getByRole("heading", { name: "开书包任务" })).toBeVisible();
  await expect(page.getByText("状态：PENDING")).toBeVisible();
});
