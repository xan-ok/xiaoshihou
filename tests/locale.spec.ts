import { expect, test } from "@playwright/test";
import { shot } from "./support";

test.describe("多语言渲染与切换", () => {
  test("根路径按浏览器语言跳转到简体中文", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/zh-cn$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(
      page.getByRole("heading", { name: /把旧时光/ }),
    ).toBeVisible();
  });

  test("三种语言页面分别渲染对应文案", async ({ page }) => {
    await page.goto("/zh-cn");
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.getByText("把旧时光，")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "四个抽屉，随便拉开一个" }),
    ).toBeVisible();
    await shot(page, "locale-zh-cn");

    await page.goto("/zh-tw");
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
    await expect(page.getByText("把舊時光，")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "四個抽屜，隨便拉開一個" }),
    ).toBeVisible();
    await shot(page, "locale-zh-tw");

    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByText("Keep old times,")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Four drawers. Pull one open." }),
    ).toBeVisible();
    await shot(page, "locale-en");
  });

  test("语言切换器写入 Cookie 并停留在当前页面", async ({ page, context }) => {
    await page.goto("/zh-cn/search?q=%E6%90%AA%E7%93%B7%E7%BC%B8");
    await expect(
      page.getByRole("heading", { name: "翻箱倒柜找一找" }),
    ).toBeVisible();

    await page.getByRole("combobox", { name: "切换语言" }).first().click();
    await page.getByRole("option", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/search\?q=/);
    await expect(
      page.getByRole("heading", { name: "Dig through the archive" }),
    ).toBeVisible();
    await shot(page, "locale-switch-en");

    const cookie = (await context.cookies()).find(
      (item) => item.name === "xs_locale",
    );
    expect(cookie?.value).toBe("en");

    await page.getByRole("combobox", { name: "Switch language" }).first().click();
    await page.getByRole("option", { name: "繁體中文" }).click();
    await expect(page).toHaveURL(/\/zh-tw\/search\?q=/);
    await expect(
      page.getByRole("heading", { name: "翻箱倒櫃找一找" }),
    ).toBeVisible();
    await shot(page, "locale-switch-zh-tw");
  });
});
