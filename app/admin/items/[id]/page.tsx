import Link from "next/link";
import { and, asc, eq, isNull, ne } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { itemAliases, items } from "@/db/schema";
import {
  mergeItemAction,
  setItemStatusAction,
  updateItemAction,
} from "@/app/admin/actions";
import { CATEGORY_LIST, CATEGORY_MAP, isCategoryKey } from "@/lib/categories";
import { publicImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminItemEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    error?: string;
    saved?: string;
    merged?: string;
  }>;
}) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const search = await searchParams;
  const [item] = await db.select().from(items).where(eq(items.id, id)).limit(1);
  if (!item) notFound();

  const [aliases, targets] = await Promise.all([
    db
      .select({ alias: itemAliases.alias })
      .from(itemAliases)
      .where(eq(itemAliases.itemId, id))
      .orderBy(asc(itemAliases.alias)),
    db
      .select({
        id: items.id,
        title: items.title,
        yearStart: items.yearStart,
        yearEnd: items.yearEnd,
      })
      .from(items)
      .where(
        and(
          ne(items.id, id),
          isNull(items.mergedIntoId),
          eq(items.status, "published"),
        ),
      )
      .orderBy(asc(items.title))
      .limit(200),
  ]);

  const category = isCategoryKey(item.category)
    ? CATEGORY_MAP[item.category]
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/items"
            className="text-sm text-ink-muted hover:text-brick"
          >
            ← 返回条目列表
          </Link>
          <h2 className="mt-1 font-serif text-2xl text-ink">{item.title}</h2>
          <p className="mt-1 text-xs text-ink-muted">
            {category?.label ?? item.category} · {item.yearStart}–
            {item.yearEnd} · {item.viewCount} 次浏览 · {item.commentCount} 条评论
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/item/${item.id}`}
            className="inline-flex min-h-10 items-center rounded-md border border-line bg-card px-3 text-sm text-ink-muted hover:text-brick"
          >
            查看前台
          </Link>
          {!item.mergedIntoId ? (
            <form action={setItemStatusAction.bind(null, item.id)}>
              <input
                type="hidden"
                name="status"
                value={item.status === "published" ? "offline" : "published"}
              />
              <button
                type="submit"
                className="inline-flex min-h-10 items-center rounded-md bg-brick px-4 text-sm text-white hover:bg-brick-deep"
              >
                {item.status === "published" ? "下线" : "上架"}
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {search.error ? (
        <p className="rounded-lg border border-brick/30 bg-brick/5 px-3 py-2 text-sm text-brick">
          {search.error}
        </p>
      ) : null}
      {search.saved ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          条目已保存。
        </p>
      ) : null}
      {search.merged ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          合并完成。旧条目链接会永久跳转到当前条目。
        </p>
      ) : null}
      {item.mergedIntoId ? (
        <p className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink-muted">
          该条目已合并到{" "}
          <Link
            href={`/admin/items/${item.mergedIntoId}`}
            className="text-brick hover:underline"
          >
            {item.mergedIntoId}
          </Link>
          ，旧链接会永久跳转。
        </p>
      ) : null}

      <form
        action={updateItemAction.bind(null, item.id)}
        encType="multipart/form-data"
        className="space-y-5 rounded-xl border border-line bg-card p-4 sm:p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-ink">
            <span className="mb-1 block text-ink-muted">标题</span>
            <input
              name="title"
              defaultValue={item.title}
              required
              maxLength={120}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
            />
          </label>
          <label className="block text-sm text-ink">
            <span className="mb-1 block text-ink-muted">分类</span>
            <select
              name="category"
              defaultValue={item.category}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
            >
              {CATEGORY_LIST.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-ink">
            <span className="mb-1 block text-ink-muted">开始年份</span>
            <input
              name="yearStart"
              type="number"
              min={1900}
              max={2100}
              defaultValue={item.yearStart}
              required
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
            />
          </label>
          <label className="block text-sm text-ink">
            <span className="mb-1 block text-ink-muted">结束年份</span>
            <input
              name="yearEnd"
              type="number"
              min={1900}
              max={2100}
              defaultValue={item.yearEnd}
              required
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
            />
          </label>
          <label className="block text-sm text-ink">
            <span className="mb-1 block text-ink-muted">状态</span>
            <select
              name="status"
              defaultValue={item.status}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
            >
              <option value="published">已上架</option>
              <option value="offline">已下线</option>
            </select>
          </label>
          <label className="block text-sm text-ink">
            <span className="mb-1 block text-ink-muted">
              封面替换（可选，jpg/png/webp，≤5MB）
            </span>
            <input
              name="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-brick file:px-3 file:py-2 file:text-white"
            />
            {item.coverImageKey ? (
              <span className="mt-2 block text-xs text-ink-muted">
                当前封面：
                <Link
                  href={publicImageUrl(item.coverImageKey)}
                  target="_blank"
                  className="text-brick hover:underline"
                >
                  查看
                </Link>
              </span>
            ) : null}
          </label>
        </div>

        <label className="block text-sm text-ink">
          <span className="mb-1 block text-ink-muted">摘要（≤280 字）</span>
          <textarea
            name="summary"
            rows={2}
            maxLength={280}
            defaultValue={item.summary ?? ""}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink focus:border-brick"
          />
        </label>

        <label className="block text-sm text-ink">
          <span className="mb-1 block text-ink-muted">
            别名（每行一个，最多 10 个）
          </span>
          <textarea
            name="aliases"
            rows={3}
            defaultValue={aliases.map((row) => row.alias).join("\n")}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink focus:border-brick"
          />
        </label>

        <label className="block text-sm text-ink">
          <span className="mb-1 block text-ink-muted">主介绍</span>
          <textarea
            name="content"
            rows={12}
            defaultValue={item.content}
            required
            className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink focus:border-brick"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-lg bg-brick px-6 text-sm font-medium text-white hover:bg-brick-deep"
          >
            保存条目
          </button>
        </div>
      </form>

      {!item.mergedIntoId ? (
        <section className="rounded-xl border border-brick/20 bg-brick/5 p-4 sm:p-5">
          <h3 className="font-serif text-xl text-ink">合并重复条目</h3>
          <p className="mt-1 text-sm text-ink-muted">
            合并后，当前条目会下线，旧链接永久跳转到目标条目；名称与别名会保留到目标条目，评论与补充一并迁移。此操作不可在界面撤销。
          </p>
          <form
            action={mergeItemAction.bind(null, item.id)}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <label className="block flex-1 text-sm text-ink">
              <span className="mb-1 block text-ink-muted">目标条目</span>
              <select
                name="targetId"
                required
                defaultValue=""
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
              >
                <option value="" disabled>
                  选择要合并到的条目
                </option>
                {targets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {target.title}（{target.yearStart}–{target.yearEnd}）
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brick px-5 text-sm font-medium text-brick hover:bg-brick hover:text-white"
            >
              确认合并
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
