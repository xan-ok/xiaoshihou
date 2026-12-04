import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_MAP } from "@/lib/categories";
import { getItemDetail } from "@/lib/items";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ItemPageProps = { params: Promise<{ id: string }> };

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
  }).format(date);
}

export async function generateMetadata({
  params,
}: ItemPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return {};

  const item = await getItemDetail(id);
  if (!item) return {};

  return {
    title: `${item.title} · 小时候`,
    description:
      item.summary ??
      item.content.replace(/\s+/g, " ").slice(0, 120) ??
      "小时候怀旧条目",
  };
}

export default async function ItemPage({ params }: ItemPageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  await connection();
  const item = await getItemDetail(id);
  if (!item) notFound();
  if (item.mergedIntoId) permanentRedirect(`/item/${item.mergedIntoId}`);

  const category = CATEGORY_MAP[item.category];
  const yearLabel =
    item.yearStart === item.yearEnd
      ? `${item.yearStart}`
      : `${item.yearStart}–${item.yearEnd}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="面包屑" className="text-sm text-ink-muted">
            <Link href="/" className="hover:text-brick">
              首页
            </Link>
            <span className="mx-2">/</span>
            <Link
              href={`/category/${item.category}`}
              className="hover:text-brick"
            >
              {category.label}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{item.title}</span>
          </nav>

          <article className="mt-6">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
              <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-line bg-[linear-gradient(135deg,#f7ebdd,#efe3d6)]">
                <span
                  aria-hidden="true"
                  className="font-serif text-7xl text-brick/70"
                >
                  {category.char}
                </span>
              </div>

              <header>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/category/${item.category}`}
                    className="inline-flex min-h-8 items-center rounded-full bg-brick px-3 text-xs text-white"
                  >
                    {category.label}
                  </Link>
                  <span className="inline-flex min-h-8 items-center rounded-full border border-line bg-card px-3 font-mono text-xs text-ink-muted">
                    {yearLabel}
                  </span>
                </div>

                <h1 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
                  {item.title}
                </h1>

                {item.summary ? (
                  <p className="mt-4 text-base leading-7 text-ink-muted">
                    {item.summary}
                  </p>
                ) : null}

                {item.aliases.length > 0 ? (
                  <p className="mt-4 text-sm leading-6 text-ink-muted">
                    <span className="text-ink">又名：</span>
                    {item.aliases.join("、")}
                  </p>
                ) : null}

                {item.tags.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag}>
                        <Link
                          href={`/search?q=${encodeURIComponent(tag)}`}
                          className="inline-flex min-h-8 items-center rounded-full border border-line px-3 text-xs text-ink-muted transition-colors hover:border-brick hover:text-brick"
                        >
                          {tag}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </header>
            </div>

            <section aria-labelledby="intro-title" className="mt-10">
              <h2
                id="intro-title"
                className="font-serif text-2xl text-ink sm:text-3xl"
              >
                主介绍
              </h2>
              <p className="mt-2 text-xs text-ink-muted">
                主介绍由条目创建者或管理员维护，保持稳定。
              </p>
              <div className="mt-4 whitespace-pre-line rounded-2xl border border-line bg-card p-5 text-base leading-8 text-ink sm:p-7">
                {item.content || "这个条目还没有主介绍。"}
              </div>
            </section>

            <section aria-labelledby="supplements-title" className="mt-10">
              <h2
                id="supplements-title"
                className="font-serif text-2xl text-ink sm:text-3xl"
              >
                补充时间线
              </h2>
              <p className="mt-2 text-xs text-ink-muted">
                网友补充会按时间记录在这里，补充功能将在后续版本开放。
              </p>

              {item.supplements.length > 0 ? (
                <ol className="mt-5 space-y-5 border-l border-line pl-5">
                  {item.supplements.map((supplement) => (
                    <li key={supplement.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[25px] top-2 h-2.5 w-2.5 rounded-full bg-brick"
                      />
                      <div className="rounded-xl border border-line bg-card p-4">
                        <p className="text-sm leading-6 text-ink">
                          {supplement.content}
                        </p>
                        <p className="mt-2 text-xs text-ink-muted">
                          {supplement.username} ·{" "}
                          {formatDate(supplement.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
                  还没有网友补充。
                </p>
              )}
            </section>

            <p className="mt-10 rounded-xl border border-line bg-card/60 p-4 text-sm leading-6 text-ink-muted">
              登录、投稿、补充、评论与图片上传将在后续里程碑开放；当前仅支持浏览与搜索。
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
