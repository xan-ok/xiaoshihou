import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_LIST } from "@/lib/categories";
import { REGION_LIST } from "@/lib/regions";
import { getSessionUser } from "@/lib/auth/session";

type SubmitPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "投稿 · 小时候" };

const checklist = [
  "先搜索名称与旧称呼，确认没有重复主条目。",
  "名称写常见叫法，别名写各地俗称。",
  "年代尽量给出起止区间，不确定就写大致年份。",
];

export default async function SubmitPage({ searchParams }: SubmitPageProps) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/submit");

  const search = await searchParams;
  const error = readParam(search.error);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label="面包屑"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              首页
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">投稿</span>
          </nav>

          <header className="mt-4">
            <span className="stamp text-brick">SUBMIT / 投稿</span>
            <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-ink sm:text-5xl">
              添加一个老物件
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              提交后进入待审核状态，管理员通过后才会公开。发布前请先搜索已有条目，同一物品只保留一条主条目。
            </p>
            <Link href="/search" className="btn btn-ghost mt-5">
              先去搜索已有条目 →
            </Link>
          </header>

          {error ? (
            <p role="alert" className="notice notice-danger mt-5">
              {error}
            </p>
          ) : null}

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] lg:items-start">
            <aside className="border-[2.5px] border-ink bg-mustard/25 p-4 shadow-hard-sm lg:sticky lg:top-24">
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink-muted">
                BEFORE YOU SUBMIT
              </p>
              <h2 className="mt-2 font-serif text-xl font-black text-ink">
                投稿前检查
              </h2>
              <ol className="mt-3 space-y-2.5">
                {checklist.map((item, index) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-6">
                    <span className="font-mono text-xs font-black text-brick">
                      0{index + 1}
                    </span>
                    <span className="text-ink-muted">{item}</span>
                  </li>
                ))}
              </ol>
            </aside>

            <form
              action="/api/v1/items"
              method="post"
              encType="multipart/form-data"
              className="border-[2.5px] border-ink bg-card shadow-hard"
            >
              <div className="space-y-6 p-5 sm:p-7">
                <section>
                  <div className="flex items-baseline gap-2 border-b-2 border-ink pb-2">
                    <span className="font-mono text-xs font-black text-brick">
                      01
                    </span>
                    <h2 className="font-serif text-xl font-black text-ink">
                      基本信息
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <label className="block">
                      <span className="field-label">名称</span>
                      <input
                        name="title"
                        required
                        maxLength={120}
                        className="field"
                      />
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="field-label">分类</span>
                        <select
                          name="category"
                          required
                          className="field"
                        >
                          {CATEGORY_LIST.map((category) => (
                            <option key={category.key} value={category.key}>
                              {category.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="field-label">地区</span>
                        <select name="region" defaultValue="mainland" className="field">
                          {REGION_LIST.map((region) => (
                            <option key={region.key} value={region.key}>
                              {region.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="block">
                      <span className="field-label">别名</span>
                      <input
                        name="aliases"
                        placeholder="用逗号分隔，例如：搪瓷杯、茶缸"
                        className="field"
                      />
                    </label>
                  </div>
                </section>

                <section className="border-t-2 border-ink pt-5">
                  <div className="flex items-baseline gap-2 border-b-2 border-ink pb-2">
                    <span className="font-mono text-xs font-black text-brick">
                      02
                    </span>
                    <h2 className="font-serif text-xl font-black text-ink">
                      年代与摘要
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="field-label">起始年代</span>
                        <input
                          name="yearStart"
                          type="number"
                          required
                          min={1900}
                          max={2100}
                          placeholder="1980"
                          className="field font-mono"
                        />
                      </label>
                      <label className="block">
                        <span className="field-label">结束年代</span>
                        <input
                          name="yearEnd"
                          type="number"
                          required
                          min={1900}
                          max={2100}
                          placeholder="1995"
                          className="field font-mono"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="field-label">
                        一句话摘要（可选，≤280 字）
                      </span>
                      <input name="summary" maxLength={280} className="field" />
                    </label>
                  </div>
                </section>

                <section className="border-t-2 border-ink pt-5">
                  <div className="flex items-baseline gap-2 border-b-2 border-ink pb-2">
                    <span className="font-mono text-xs font-black text-brick">
                      03
                    </span>
                    <h2 className="font-serif text-xl font-black text-ink">
                      主介绍与标签
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <label className="block">
                      <span className="field-label">主介绍</span>
                      <textarea
                        name="content"
                        required
                        rows={8}
                        maxLength={10000}
                        className="field leading-7"
                      />
                    </label>

                    <label className="block">
                      <span className="field-label">
                        标签（可选，用逗号分隔）
                      </span>
                      <input
                        name="tags"
                        placeholder="例如：家电、老物件"
                        className="field"
                      />
                    </label>
                  </div>
                </section>

                <section className="border-t-2 border-ink pt-5">
                  <div className="flex items-baseline gap-2 border-b-2 border-ink pb-2">
                    <span className="font-mono text-xs font-black text-brick">
                      04
                    </span>
                    <h2 className="font-serif text-xl font-black text-ink">
                      图片
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <label className="block">
                      <span className="field-label">
                        主图（封面，可选，jpg/png/webp，≤5MB）
                      </span>
                      <input
                        name="cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="field-file"
                      />
                      <span className="mt-1.5 block text-xs text-ink-muted">
                        主图用于列表卡片，图片保存在项目本地
                        storage/uploads。
                      </span>
                    </label>

                    <label className="block">
                      <span className="field-label">
                        附属图（可选，最多 6 张，单张 ≤5MB）
                      </span>
                      <input
                        name="images"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="field-file"
                      />
                      <span className="mt-1.5 block text-xs text-ink-muted">
                        附属图会在详情页展示，可上传细节、包装或使用场景。
                      </span>
                    </label>
                  </div>
                </section>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-[2.5px] border-ink bg-paper-deep/40 p-5 sm:p-6">
                <span className="text-xs text-ink-muted">
                  提交后进入待审核，管理员通过后公开；重复条目请先搜索再补充。
                </span>
                <button type="submit" className="btn btn-primary px-7">
                  提交待审核
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
