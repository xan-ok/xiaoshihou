import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LocaleLink } from "@/components/locale-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    metaTitle: "发一条往事 · 怀旧广场 · 小时候",
    breadcrumb: "面包屑",
    home: "首页",
    plaza: "怀旧广场",
    post: "发一条往事",
    stamp: "POST / 发帖",
    title: "把这段往事摊开",
    intro: "不用完整，不用正确。写下你记得的那一部分，剩下的交给评论区。",
    beforeStamp: "BEFORE YOU POST",
    beforeTitle: "发布前看一眼",
    tips: [
      "可以只写文字，也可以配最多 9 张图。",
      "标题写清楚这段往事的由头，正文慢慢讲。",
      "发布后立即公开，管理员只在事后处置。",
    ],
    sectionTitle: "这段往事叫什么",
    titleLabel: "标题",
    titlePlaceholder: "例如：外婆家那台总爱发热的电视",
    sectionContent: "慢慢讲",
    contentLabel: "正文",
    contentPlaceholder: "那天的光线、声音、味道，或者只记得的一句话……",
    sectionImages: "配几张图（可选）",
    imagesLabel:
      "最多 9 张，jpg / png / webp，单张 ≤5MB；不选就是纯文字往事",
    publishAs: "以 {name} 的身份发布，发布即公开。",
    submit: "发布到广场",
  },
  "zh-tw": {
    metaTitle: "發一則往事 · 懷舊廣場 · 小時候",
    breadcrumb: "麵包屑",
    home: "首頁",
    plaza: "懷舊廣場",
    post: "發一則往事",
    stamp: "POST / 發文",
    title: "把這段往事攤開",
    intro: "不用完整，不用正確。寫下你記得的那一部分，剩下的交給留言區。",
    beforeStamp: "BEFORE YOU POST",
    beforeTitle: "發布前看一眼",
    tips: [
      "可以只寫文字，也可以配最多 9 張圖。",
      "標題寫清楚這段往事的由來，正文慢慢說。",
      "發布後立即公開，管理員只在事後處置。",
    ],
    sectionTitle: "這段往事叫什麼",
    titleLabel: "標題",
    titlePlaceholder: "例如：外婆家那台總愛發熱的電視",
    sectionContent: "慢慢說",
    contentLabel: "正文",
    contentPlaceholder: "那天的光線、聲音、味道，或者只記得的一句話……",
    sectionImages: "配幾張圖（可選）",
    imagesLabel:
      "最多 9 張，jpg / png / webp，單張 ≤5MB；不選就是純文字往事",
    publishAs: "以 {name} 的身分發布，發布即公開。",
    submit: "發布到廣場",
  },
  en: {
    metaTitle: "Post a memory · Nostalgia Plaza · Childhood",
    breadcrumb: "Breadcrumb",
    home: "Home",
    plaza: "Nostalgia Plaza",
    post: "Post a memory",
    stamp: "POST",
    title: "Lay this memory out",
    intro:
      "It doesn't have to be complete or correct. Write down the part you remember; leave the rest to the comments.",
    beforeStamp: "BEFORE YOU POST",
    beforeTitle: "A quick look before posting",
    tips: [
      "Text is enough, or add up to 9 images.",
      "Give the memory a clear title, then tell the story at your own pace.",
      "It goes public immediately; admins step in only afterward.",
    ],
    sectionTitle: "What is this memory called?",
    titleLabel: "Title",
    titlePlaceholder: "For example: the TV at Grandma's that always ran hot",
    sectionContent: "Tell it slowly",
    contentLabel: "Body",
    contentPlaceholder:
      "The light, the sound, the smell of that day—or just the one sentence you remember…",
    sectionImages: "Add a few images (optional)",
    imagesLabel:
      "Up to 9, jpg / png / webp, ≤5MB each. Leave empty for a text-only memory.",
    publishAs: "Publishing as {name}; public immediately.",
    submit: "Post to the plaza",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type NewPostPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: COPY[locale].metaTitle };
}

export default async function NewPostPage({ searchParams }: NewPostPageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const user = await getSessionUser();
  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/plaza/new`)}`);
  }

  const search = await searchParams;
  const error = readParam(search.error);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label={copy.breadcrumb}
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <LocaleLink
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {copy.home}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <LocaleLink
              href="/plaza"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {copy.plaza}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{copy.post}</span>
          </nav>

          <header className="mt-4">
            <span className="stamp text-brick">{copy.stamp}</span>
            <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-ink sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              {copy.intro}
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
                {copy.beforeStamp}
              </p>
              <h2 className="mt-2 font-serif text-xl font-black text-ink">
                {copy.beforeTitle}
              </h2>
              <ol className="mt-3 space-y-2.5">
                {copy.tips.map((tip, index) => (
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
                      {copy.sectionTitle}
                    </h2>
                  </div>
                  <label className="mt-4 block">
                    <span className="field-label">{copy.titleLabel}</span>
                    <input
                      name="title"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder={copy.titlePlaceholder}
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
                      {copy.sectionContent}
                    </h2>
                  </div>
                  <label className="mt-4 block">
                    <span className="field-label">{copy.contentLabel}</span>
                    <textarea
                      name="content"
                      required
                      rows={10}
                      maxLength={5000}
                      placeholder={copy.contentPlaceholder}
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
                      {copy.sectionImages}
                    </h2>
                  </div>
                  <label className="mt-4 block">
                    <span className="field-label">{copy.imagesLabel}</span>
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
                    {format(copy.publishAs, { name: user.username })}
                  </span>
                  <button type="submit" className="btn btn-primary">
                    {copy.submit}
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
