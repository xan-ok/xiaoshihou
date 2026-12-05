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
import { getItemRatingSummary } from "@/lib/ratings";
import { REGION_LIST, REGION_MAP } from "@/lib/regions";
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
  const rating = await getItemRatingSummary(id);

  const category = isCategoryKey(item.category)
    ? CATEGORY_MAP[item.category]
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink pb-4">
        <div>
          <Link
            href="/admin/items"
            className="inline-flex min-h-11 items-center font-mono text-[10px] font-bold tracking-[0.12em] text-ink-muted hover:text-brick"
          >
            ← 返回条目列表
          </Link>
          <h2 className="mt-1 font-serif text-3xl font-black text-ink">
            {item.title}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {item.coverIsAiGenerated ? (
              <span className="inline-flex min-h-8 items-center border-2 border-ink bg-mustard px-2 font-mono text-[10px] font-black tracking-[0.1em] text-ink">
                封面：AI 生成示意图
              </span>
            ) : null}
            <span className="inline-flex min-h-8 items-center border-2 border-ink bg-card px-2 font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
              {item.status === "published" ? "已上架" : "未上架"}
            </span>
          </div>
          <p className="mt-1 font-mono text-[10px] text-ink-muted">
            {category?.label ?? item.category} ·{" "}
            {REGION_MAP[item.region].label} · {item.yearStart}–
            {item.yearEnd} · {item.viewCount} 次浏览 · {item.commentCount} 条评论
            {" · "}
            怀旧指数{" "}
            {rating.count ? `${rating.average.toFixed(1)}（${rating.count} 人）` : "暂无评分"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/item/${item.id}`} className="btn btn-ghost">
            查看前台
          </Link>
          {!item.mergedIntoId && item.status === "pending" ? (
            <>
              <form action={setItemStatusAction.bind(null, item.id)}>
                <input type="hidden" name="status" value="published" />
                <button type="submit" className="btn btn-primary">
                  通过
                </button>
              </form>
              <form action={setItemStatusAction.bind(null, item.id)}>
                <input type="hidden" name="status" value="offline" />
                <button type="submit" className="btn btn-ghost">
                  驳回
                </button>
              </form>
            </>
          ) : null}
          {!item.mergedIntoId && item.status !== "pending" ? (
            <form action={setItemStatusAction.bind(null, item.id)}>
              <input
                type="hidden"
                name="status"
                value={item.status === "published" ? "offline" : "published"}
              />
              <button type="submit" className="btn btn-primary">
                {item.status === "published" ? "下线" : "上架"}
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {search.error ? (
        <p className="notice notice-danger">{search.error}</p>
      ) : null}
      {search.saved ? (
        <p className="notice notice-success">条目已保存。</p>
      ) : null}
      {search.merged ? (
        <p className="notice notice-success">
          合并完成。旧条目链接会永久跳转到当前条目。
        </p>
      ) : null}
      {item.mergedIntoId ? (
        <p className="notice notice-muted">
          该条目已合并到{" "}
          <Link
            href={`/admin/items/${item.mergedIntoId}`}
            className="font-bold text-brick underline"
          >
            {item.mergedIntoId}
          </Link>
          ，旧链接会永久跳转。
        </p>
      ) : null}

      <form
        action={updateItemAction.bind(null, item.id)}
        encType="multipart/form-data"
        className="space-y-5 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-6"
      >
        <div className="border-b-2 border-ink pb-2">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
            EDIT ITEM
          </span>
          <h3 className="mt-1 font-serif text-xl font-black text-ink">
            编辑条目
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">标题</span>
            <input
              name="title"
              defaultValue={item.title}
              required
              maxLength={120}
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">分类</span>
            <select name="category" defaultValue={item.category} className="field">
              {CATEGORY_LIST.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">地区</span>
            <select name="region" defaultValue={item.region} className="field">
              {REGION_LIST.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">开始年份</span>
            <input
              name="yearStart"
              type="number"
              min={1900}
              max={2100}
              defaultValue={item.yearStart}
              required
              className="field font-mono"
            />
          </label>
          <label className="block">
            <span className="field-label">结束年份</span>
            <input
              name="yearEnd"
              type="number"
              min={1900}
              max={2100}
              defaultValue={item.yearEnd}
              required
              className="field font-mono"
            />
          </label>
          <label className="block">
            <span className="field-label">状态</span>
            <select name="status" defaultValue={item.status} className="field">
              <option value="pending">待审核</option>
              <option value="published">已上架</option>
              <option value="offline">已下线</option>
            </select>
          </label>
          <label className="block">
            <span className="field-label">
              封面替换（可选，jpg/png/webp，≤5MB）
            </span>
            <input
              name="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="field-file"
            />
            {item.coverImageKey ? (
              <span className="mt-2 block text-xs text-ink-muted">
                当前封面：
                <Link
                  href={publicImageUrl(item.coverImageKey)}
                  target="_blank"
                  className="font-bold text-brick hover:underline"
                >
                  查看
                </Link>
              </span>
            ) : null}
          </label>
          <label className="flex items-start gap-3 border-2 border-ink bg-paper-deep/40 p-3 sm:col-span-2">
            <input
              name="coverIsAiGenerated"
              type="checkbox"
              defaultChecked={item.coverIsAiGenerated}
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#b02a1c]"
            />
            <span className="text-xs leading-6 text-ink-muted">
              <span className="block font-bold text-ink">
                封面为 AI 生成示意图
              </span>
              勾选后详情页封面与后台列表显示「AI 生成示意图」标识。用户上传的封面保持不勾选。
            </span>
          </label>
        </div>

        <label className="block">
          <span className="field-label">摘要（≤280 字）</span>
          <textarea
            name="summary"
            rows={2}
            maxLength={280}
            defaultValue={item.summary ?? ""}
            className="field leading-7"
          />
        </label>

        <label className="block">
          <span className="field-label">别名（每行一个，最多 10 个）</span>
          <textarea
            name="aliases"
            rows={3}
            defaultValue={aliases.map((row) => row.alias).join("\n")}
            className="field leading-7"
          />
        </label>

        <label className="block">
          <span className="field-label">主介绍</span>
          <textarea
            name="content"
            rows={12}
            defaultValue={item.content}
            required
            className="field leading-7"
          />
        </label>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary px-7">
            保存条目
          </button>
        </div>
      </form>

      {!item.mergedIntoId ? (
        <section className="border-[2.5px] border-brick bg-brick/5 p-4 shadow-hard-sm sm:p-6">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-brick">
            DANGER ZONE
          </span>
          <h3 className="mt-1 font-serif text-xl font-black text-ink">
            合并重复条目
          </h3>
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            合并后，当前条目会下线，旧链接永久跳转到目标条目；名称与别名会保留到目标条目，评论与补充一并迁移。此操作不可在界面撤销。
          </p>
          <form
            action={mergeItemAction.bind(null, item.id)}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <label className="block flex-1">
              <span className="field-label">目标条目</span>
              <select
                name="targetId"
                required
                defaultValue=""
                className="field"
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
              className="inline-flex min-h-11 items-center justify-center border-2 border-brick bg-card px-5 text-sm font-bold text-brick shadow-hard-sm transition-colors hover:bg-brick hover:text-paper"
            >
              确认合并
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
