import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_LIST } from "@/lib/categories";
import { getSessionUser } from "@/lib/auth/session";

type SubmitPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "投稿 · 小时候" };

export default async function SubmitPage({ searchParams }: SubmitPageProps) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/submit");

  const search = await searchParams;
  const error = readParam(search.error);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="面包屑" className="text-sm text-ink-muted">
            <Link href="/" className="hover:text-brick">
              首页
            </Link>
            <span className="mx-2">/</span>
            <span>投稿</span>
          </nav>

          <header className="mt-5">
            <p className="text-xs tracking-[0.3em] text-brick">SUBMIT</p>
            <h1 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
              添加一个老物件
            </h1>
            <p className="mt-3 text-base leading-7 text-ink-muted">
              发布前请先搜索已有条目，同一物品只保留一条主条目。当前版本发布后直接可见，暂不做人工审核。
            </p>
            <Link
              href="/search"
              className="mt-3 inline-flex min-h-11 items-center text-sm text-brick hover:underline"
            >
              先去搜索已有条目
            </Link>
          </header>

          {error ? (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-brick/30 bg-brick/5 px-3 py-2 text-sm text-brick"
            >
              {error}
            </p>
          ) : null}

          <form
            action="/api/v1/items"
            method="post"
            encType="multipart/form-data"
            className="mt-6 space-y-5 rounded-2xl border border-line bg-card p-5 sm:p-7"
          >
            <label className="block text-sm text-ink">
              <span className="mb-1.5 block text-ink-muted">名称</span>
              <input
                name="title"
                required
                maxLength={120}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm text-ink">
                <span className="mb-1.5 block text-ink-muted">分类</span>
                <select
                  name="category"
                  required
                  className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
                >
                  {CATEGORY_LIST.map((category) => (
                    <option key={category.key} value={category.key}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-ink">
                <span className="mb-1.5 block text-ink-muted">别名</span>
                <input
                  name="aliases"
                  placeholder="用逗号分隔，例如：搪瓷杯、茶缸"
                  className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink placeholder:text-ink-muted/70 focus:border-brick"
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm text-ink">
                <span className="mb-1.5 block text-ink-muted">起始年代</span>
                <input
                  name="yearStart"
                  type="number"
                  required
                  min={1900}
                  max={2100}
                  placeholder="1980"
                  className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
                />
              </label>
              <label className="block text-sm text-ink">
                <span className="mb-1.5 block text-ink-muted">结束年代</span>
                <input
                  name="yearEnd"
                  type="number"
                  required
                  min={1900}
                  max={2100}
                  placeholder="1995"
                  className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
                />
              </label>
            </div>

            <label className="block text-sm text-ink">
              <span className="mb-1.5 block text-ink-muted">
                一句话摘要（可选）
              </span>
              <input
                name="summary"
                maxLength={280}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
              />
            </label>

            <label className="block text-sm text-ink">
              <span className="mb-1.5 block text-ink-muted">主介绍</span>
              <textarea
                name="content"
                required
                rows={8}
                maxLength={10000}
                className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink focus:border-brick"
              />
            </label>

            <label className="block text-sm text-ink">
              <span className="mb-1.5 block text-ink-muted">
                标签（可选，用逗号分隔）
              </span>
              <input
                name="tags"
                placeholder="例如：家电、老物件"
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink placeholder:text-ink-muted/70 focus:border-brick"
              />
            </label>

            <label className="block text-sm text-ink">
              <span className="mb-1.5 block text-ink-muted">
                主图（封面，可选，jpg/png/webp，≤5MB）
              </span>
              <input
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-brick file:px-3 file:py-2 file:text-sm file:text-white"
              />
              <span className="mt-1 block text-xs text-ink-muted">
                主图用于列表卡片，图片保存在项目本地 storage/uploads。
              </span>
            </label>

            <label className="block text-sm text-ink">
              <span className="mb-1.5 block text-ink-muted">
                附属图（可选，最多 6 张，单张 ≤5MB）
              </span>
              <input
                name="images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-brick file:px-3 file:py-2 file:text-sm file:text-white"
              />
              <span className="mt-1 block text-xs text-ink-muted">
                附属图会在详情页展示，可上传细节、包装或使用场景。
              </span>
            </label>

            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep sm:w-auto"
            >
              发布条目
            </button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
