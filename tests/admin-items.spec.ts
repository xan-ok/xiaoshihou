import { expect, test } from "@playwright/test";
import {
  ADMIN_STATE,
  createComment,
  createItem,
  createSupplement,
  itemStatus,
} from "./admin-support";
import { USER_A, dbRows, shot, uniqueSuffix } from "./support";

test.use({ storageState: ADMIN_STATE });

test.describe("后台条目审核、编辑与合并", () => {
  test("待审条目可审核通过、下线、重新上架与驳回", async ({ page }) => {
    const suffix = uniqueSuffix();
    const approveTitle = `E2E 审核通过 ${suffix}`;
    const rejectTitle = `E2E 审核驳回 ${suffix}`;
    const approveId = await createItem({
      title: approveTitle,
      creator: USER_A.username,
      status: "pending",
    });
    const rejectId = await createItem({
      title: rejectTitle,
      creator: USER_A.username,
      status: "pending",
    });

    await page.goto("/zh-cn/admin/items?status=pending");
    await expect(
      page.getByRole("heading", { name: "条目管理" }),
    ).toBeVisible();

    const approveRow = page
      .locator("table tbody tr")
      .filter({ hasText: approveTitle });
    await expect(approveRow).toBeVisible();
    await Promise.all([
      page.waitForURL(/updated=online/),
      approveRow.getByRole("button", { name: "通过", exact: true }).click(),
    ]);
    await expect(page.getByText("条目状态已更新。")).toBeVisible();
    expect((await itemStatus(approveId)).status).toBe("published");
    expect((await itemStatus(approveId)).approved_at).not.toBeNull();
    await shot(page, "admin-items-approved");

    const offlineRow = page
      .locator("table tbody tr")
      .filter({ hasText: approveTitle });
    await Promise.all([
      page.waitForURL(/updated=offline/),
      offlineRow.getByRole("button", { name: "下线", exact: true }).click(),
    ]);
    expect((await itemStatus(approveId)).status).toBe("offline");
    await shot(page, "admin-items-offline");

    const reonlineRow = page
      .locator("table tbody tr")
      .filter({ hasText: approveTitle });
    await Promise.all([
      page.waitForURL(/updated=online/),
      reonlineRow.getByRole("button", { name: "上架", exact: true }).click(),
    ]);
    expect((await itemStatus(approveId)).status).toBe("published");

    const rejectRow = page
      .locator("table tbody tr")
      .filter({ hasText: rejectTitle });
    await Promise.all([
      page.waitForURL(/updated=offline/),
      rejectRow.getByRole("button", { name: "驳回", exact: true }).click(),
    ]);
    expect((await itemStatus(rejectId)).status).toBe("offline");
    await shot(page, "admin-items-rejected");
  });

  test("条目编辑可修改标题、分类、地区、年代与别名", async ({ page }) => {
    const suffix = uniqueSuffix();
    const originalTitle = `E2E 待编辑条目 ${suffix}`;
    const updatedTitle = `E2E 已编辑条目 ${suffix}`;
    const itemId = await createItem({
      title: originalTitle,
      creator: USER_A.username,
      status: "pending",
      category: "used",
      region: "mainland",
      yearStart: 1980,
      yearEnd: 1990,
    });

    await page.goto(`/zh-cn/admin/items/${itemId}`);
    await expect(
      page.getByRole("heading", { name: originalTitle }),
    ).toBeVisible();
    await shot(page, "admin-item-edit");

    await page.locator('input[name="title"]').fill(updatedTitle);
    await page.locator('select[name="category"]').selectOption("eat");
    await page.locator('select[name="region"]').selectOption("taiwan");
    await page.locator('input[name="yearStart"]').fill("1985");
    await page.locator('input[name="yearEnd"]').fill("1995");
    await page.locator('select[name="status"]').selectOption("published");
    await page.locator('textarea[name="summary"]').fill("E2E 编辑后的摘要");
    await page
      .locator('textarea[name="aliases"]')
      .fill("E2E别名一\nE2E别名二");
    await page
      .locator('textarea[name="content"]')
      .fill("E2E 编辑后的主介绍，用于验证后台条目编辑。");
    await page.locator('input[name="coverIsAiGenerated"]').check();

    await Promise.all([
      page.waitForURL(/saved=1/),
      page.getByRole("button", { name: "保存条目" }).click(),
    ]);
    await expect(page.getByText("条目已保存。")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: updatedTitle }),
    ).toBeVisible();
    await shot(page, "admin-item-saved");

    const [row] = await dbRows<{
      title: string;
      category: string;
      region: string;
      year_start: number;
      year_end: number;
      status: string;
      summary: string;
      cover_is_ai_generated: boolean;
    }>(
      `select title, category, region, year_start, year_end, status, summary,
              cover_is_ai_generated
       from items where id = $1`,
      [itemId],
    );
    expect(row).toMatchObject({
      title: updatedTitle,
      category: "eat",
      region: "taiwan",
      year_start: 1985,
      year_end: 1995,
      status: "published",
      summary: "E2E 编辑后的摘要",
      cover_is_ai_generated: true,
    });

    const aliases = await dbRows<{ alias: string }>(
      `select alias from item_aliases where item_id = $1 order by alias`,
      [itemId],
    );
    expect(aliases.map((entry) => entry.alias)).toEqual([
      "E2E别名一",
      "E2E别名二",
    ]);
  });

  test("重复条目合并后旧链接永久跳转，评论与补充一并迁移", async ({
    page,
  }) => {
    const suffix = uniqueSuffix();
    const sourceTitle = `E2E 重复条目 ${suffix}`;
    const targetTitle = `E2E 主条目 ${suffix}`;
    const commentContent = `E2E 合并前评论 ${suffix}`;
    const supplementContent = `E2E 合并前补充 ${suffix}`;

    const targetId = await createItem({
      title: targetTitle,
      creator: USER_A.username,
      status: "published",
    });
    const sourceId = await createItem({
      title: sourceTitle,
      creator: USER_A.username,
      status: "pending",
      aliases: ["E2E源别名"],
    });
    await createComment({
      itemId: sourceId,
      author: USER_A.username,
      content: commentContent,
    });
    await createSupplement({
      itemId: sourceId,
      author: USER_A.username,
      content: supplementContent,
    });

    await page.goto(`/zh-cn/admin/items/${sourceId}`);
    await expect(
      page.getByRole("heading", { name: sourceTitle }),
    ).toBeVisible();
    await page.locator('select[name="targetId"]').selectOption(targetId);
    await Promise.all([
      page.waitForURL(new RegExp(`/admin/items/${targetId}\\?merged=1`)),
      page.getByRole("button", { name: "确认合并" }).click(),
    ]);
    await expect(
      page.getByText("合并完成。旧条目链接会永久跳转到当前条目。"),
    ).toBeVisible();
    await shot(page, "admin-item-merged");

    const source = await itemStatus(sourceId);
    expect(source.status).toBe("offline");
    expect(source.merged_into_id).toBe(targetId);

    const targetAliases = await dbRows<{ alias: string }>(
      `select alias from item_aliases where item_id = $1`,
      [targetId],
    );
    expect(targetAliases.map((entry) => entry.alias)).toContain(sourceTitle);

    const migratedComment = await dbRows<{ item_id: string }>(
      `select item_id from comments where content = $1`,
      [commentContent],
    );
    expect(migratedComment).toEqual([{ item_id: targetId }]);

    const migratedSupplement = await dbRows<{ item_id: string }>(
      `select item_id from supplements where content = $1`,
      [supplementContent],
    );
    expect(migratedSupplement).toEqual([{ item_id: targetId }]);

    await page.goto(`/zh-cn/item/${sourceId}`);
    await expect(page).toHaveURL(new RegExp(`/zh-cn/item/${targetId}$`));
    await expect(
      page.getByRole("heading", { name: targetTitle }),
    ).toBeVisible();
    await shot(page, "admin-item-merge-redirect");
  });
});
