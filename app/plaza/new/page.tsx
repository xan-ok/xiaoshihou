import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "发一条往事 · 怀旧广场 · 小时候",
};

type NewPostPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const tips = [
  "可以只写文字，也可以配最多 9 张图。",
  "标题写清楚这段往事的由头，正文慢慢讲。",
  "发布后立即公开，管理员只在事后处置。",
];

export default async function NewPostPage({ searchParams }: NewPostPageProps) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/plaza/new");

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
            <Link
              href="/plaza"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              怀旧广场
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">发一条往事</span>
          </nav>

          <header className="mt-4">
            <span className="stamp text-brick">POST / 发帖</span>
            <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-ink sm:text-5xl">
              把这段往事摊开
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              不用完整，不用正确。写下你记得的那一部分，剩下的交给评论区。
            </p>
          </header>

          {error ? (
            <p role="alert" className="notice notice-danger mt-5">
              {error}
            </p>
          ) : null}

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] lg:items-start">
            <aside className="border-[2.5px] border-ink bg-mustard/25 p-4 shadow-hard-sm lg:sticky lg:top-24">
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink-muted">
                BEFORE YOU POST
              </p>
              <h2 className="mt-2 font-serif text-xl font-black text-ink">
                发布前看一眼
              </h2>
              <ol className="mt-3 space-y-2.5">
                {tips.map((tip, index) => (
                  <li key={tip} className="flex gap-2.5 text-sm leading-6">
                    <span className="font-mono text-xs font-black text-brick">
                      0{index + 1}
                    </span>
                    <span className="text-ink-muted">{tip}</span>
                  </li>
                ))}
              </ol>
            </aside>

            <form
              action="/api/v1/posts"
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
                      这段往事叫什么
                    </h2>
                  </div>
                  <label className="mt-4 block">
                    <span className="field-label">标题</span>
                    <input
                      name="title"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="例如：外婆家那台总爱发热的电视"
                      className="field"
                    />
                  </label>
                </section>

                <section className="border-t-2 border-ink pt-5">
                  <div className="flex items-baseline gap-2 border-b-2 border-ink pb-2">
                    <span className="font-mono text-xs font-black text-brick">
                      02
                    </span>
                    <h2 className="font-serif text-xl font-black text-ink">
                      慢慢讲
                    </h2>
                  </div>
                  <label className="mt-4 block">
                    <span className="field-label">正文</span>
                    <textarea
                      name="content"
                      required
                      rows={10}
                      maxLength={5000}
                      placeholder="那天的光线、声音、味道，或者只记得的一句话……"
                      className="field leading-8"
                    />
                  </label>
                </section>

                <section className="border-t-2 border-ink pt-5">
                  <div className="flex items-baseline gap-2 border-b-2 border-ink pb-2">
                    <span className="font-mono text-xs font-black text-brick">
                      03
                    </span>
                    <h2 className="font-serif text-xl font-black text-ink">
                      配几张图（可选）
                    </h2>
                  </div>
                  <label className="mt-4 block">
                    <span className="field-label">
                      最多 9 张，jpg / png / webp，单张 ≤5MB；不选就是纯文字往事
                    </span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="field-file"
                    />
                  </label>
                </section>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink pt-5">
                  <span className="text-xs text-ink-muted">
                    以 {user.username} 的身份发布，发布即公开。
                  </span>
                  <button type="submit" className="btn btn-primary">
                    发布到广场
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
