import { test, expect } from "@playwright/test";
import { ADMIN_STORAGE_PATH } from "../../constants";
import { navigateToPage } from "../../helpers/navigation";
import { Page } from "../../fixtures/pages";

test.describe("i18n zh-CN", () => {
  test.use({ storageState: ADMIN_STORAGE_PATH });

  test("Virtual Keys table renders a translated column header", async ({ page }) => {
    await page.goto("/ui");
    await navigateToPage(page, Page.ApiKeys);
    await expect(page.getByText("密钥 ID").first()).toBeVisible();
  });
});
