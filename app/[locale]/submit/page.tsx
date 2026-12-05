import { redirect } from "next/navigation";
import { LocaleLink } from "@/components/locale-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  CATEGORY_LIST,
  categoryLabel,
} from "@/lib/categories";
import { REGION_LIST, regionLabel } from "@/lib/regions";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

type SubmitPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    meta: "投稿 · 小时候",
    breadcrumb: "面包屑",
    home: "首页",
    submit: "投稿",
    stamp: "SUBMIT / 投稿",
    title: "添加一个老物件",
    intro:
      "提交后进入待审核状态，管理员通过后才会公开。发布前请先搜索已有条目，同一物品只保留一条主条目。",
    searchFirst: "先去搜索已有条目 →",
    checklistTitle: "投稿前检查",
    checklist: [
      "先搜索名称与旧称呼，确认没有重复主条目。",
      "名称写常见叫法，别名写各地俗称。",
      "年代尽量给出起止区间，不确定就写大致年份。",
    ],
    basic: "基本信息",
    name: "名称",
    category: "分类",
    region: "地区",
    aliases: "别名",
    aliasesPlaceholder: "用逗号分隔，例如：搪瓷杯、茶缸",
    yearsTitle: "年代与摘要",
    yearStart: "起始年代",
    yearEnd: "结束年代",
    summary: "一句话摘要（可选，≤280 字）",
    contentTitle: "主介绍与标签",
    content: "主介绍",
    tags: "标签（可选，用逗号分隔）",
    tagsPlaceholder: "例如：家电、老物件",
    imagesTitle: "图片",
    cover: "主图（封面，可选，jpg/png/webp，≤5MB）",
    coverNote: "主图用于列表卡片，图片保存在项目本地 storage/uploads。",
    gallery: "附属图（可选，最多 6 张，单张 ≤5MB）",
    galleryNote: "附属图会在详情页展示，可上传细节、包装或使用场景。",
    footerNote: "提交后进入待审核，管理员通过后公开；重复条目请先搜索再补充。",
    footerSubmit: "提交待审核",
  },
  "zh-tw": {
    meta: "投稿 · 小時候",
    breadcrumb: "麵包屑",
    home: "首頁",
    submit: "投稿",
    stamp: "SUBMIT / 投稿",
    title: "新增一個老物件",
    intro:
      "送出後進入待審核狀態，管理員通過後才會公開。發布前請先搜尋已有條目，同一物品只保留一條主條目。",
    searchFirst: "先去搜尋已有條目 →",
    checklistTitle: "投稿前檢查",
    checklist: [
      "先搜尋名稱與舊稱呼，確認沒有重複主條目。",
      "名稱寫常見叫法，別名寫各地俗稱。",
      "年代盡量給出起止區間，不確定就寫大致年份。",
    ],
    basic: "基本資訊",
    name: "名稱",
    category: "分類",
    region: "地區",
    aliases: "別名",
    aliasesPlaceholder: "用逗號分隔，例如：搪瓷杯、茶缸",
    yearsTitle: "年代與摘要",
    yearStart: "起始年代",
    yearEnd: "結束年代",
    summary: "一句話摘要（可選，≤280 字）",
    contentTitle: "主介紹與標籤",
    content: "主介紹",
    tags: "標籤（可選，用逗號分隔）",
    tagsPlaceholder: "例如：家電、老物件",
    imagesTitle: "圖片",
    cover: "主圖（封面，可選，jpg/png/webp，≤5MB）",
    coverNote: "主圖用於列表卡片，圖片保存在專案本地 storage/uploads。",
    gallery: "附屬圖（可選，最多 6 張，單張 ≤5MB）",
    galleryNote: "附屬圖會在詳情頁展示，可上傳細節、包裝或使用場景。",
    footerNote: "送出後進入待審核，管理員通過後公開；重複條目請先搜尋再補充。",
    footerSubmit: "送出待審核",
  },
  en: {
    meta: "Submit · Childhood",
    breadcrumb: "Breadcrumb",
    home: "Home",
    submit: "Submit",
    stamp: "SUBMIT",
    title: "Add an old object",
    intro:
      "Submissions enter a pending review and become public only after admin approval. Search existing entries first; keep one main entry per object.",
    searchFirst: "Search existing entries first →",
    checklistTitle: "Before you submit",
    checklist: [
      "Search the name and old nicknames to avoid duplicate main entries.",
      "Use the common name as the title and local nicknames as aliases.",
      "Give a start and end year; an approximate year is fine.",
    ],
    basic: "Basic information",
    name: "Name",
    category: "Category",
    region: "Region",
    aliases: "Aliases",
    aliasesPlaceholder: "Comma-separated, e.g. enamel cup, tea mug",
    yearsTitle: "Years and summary",
    yearStart: "Start year",
    yearEnd: "End year",
    summary: "One-line summary (optional, ≤280 characters)",
    contentTitle: "Main introduction and tags",
    content: "Main introduction",
    tags: "Tags (optional, comma-separated)",
    tagsPlaceholder: "e.g. appliances, everyday objects",
    imagesTitle: "Images",
    cover: "Cover image (optional, jpg/png/webp, ≤5MB)",
    coverNote:
      "The cover is used on list cards; images are stored locally under storage/uploads.",
    gallery: "Additional images (optional, up to 6, ≤5MB each)",
    galleryNote:
      "Additional images appear on the detail page—upload details, packaging, or usage scenes.",
    footerNote:
      "Submissions enter pending review and go public after approval. Search before adding duplicates.",
    footerSubmit: "Submit for review",
  },
} as const;

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata() {
  const locale = await getLocale();
  return { title: COPY[locale].meta };
}

export default async function SubmitPage({ searchParams }: SubmitPageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login?next=/${locale}/submit`);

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
            <span className="text-ink">{copy.submit}</span>
          </nav>

          <header className="mt-4">
            <span className="stamp text-brick">{copy.stamp}</span>
            <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-ink sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              {copy.intro}
            </p>
            <LocaleLink href="/search" className="btn btn-ghost mt-5">
              {copy.searchFirst}
            </LocaleLink>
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
                {copy.checklistTitle}
              </h2>
              <ol className="mt-3 space-y-2.5">
                {copy.checklist.map((item, index) => (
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
                      {copy.basic}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <label className="block">
                      <span className="field-label">{copy.name}</span>
                      <input
                        name="title"
                        required
                        maxLength={120}
                        className="field"
                      />
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="field-label">{copy.category}</span>
                        <select
                          name="category"
                          required
                          className="field"
                        >
                          {CATEGORY_LIST.map((category) => (
                            <option key={category.key} value={category.key}>
                              {categoryLabel(category.key, locale)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="field-label">{copy.region}</span>
                        <select
                          name="region"
                          defaultValue="mainland"
                          className="field"
                        >
                          {REGION_LIST.map((region) => (
                            <option key={region.key} value={region.key}>
                              {regionLabel(region.key, locale)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="block">
                      <span className="field-label">{copy.aliases}</span>
                      <input
                        name="aliases"
                        placeholder={copy.aliasesPlaceholder}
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
                      {copy.yearsTitle}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="field-label">{copy.yearStart}</span>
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
                        <span className="field-label">{copy.yearEnd}</span>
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
                      <span className="field-label">{copy.summary}</span>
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
                      {copy.contentTitle}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <label className="block">
                      <span className="field-label">{copy.content}</span>
                      <textarea
                        name="content"
                        required
                        rows={8}
                        maxLength={10000}
                        className="field leading-7"
                      />
                    </label>

                    <label className="block">
                      <span className="field-label">{copy.tags}</span>
                      <input
                        name="tags"
                        placeholder={copy.tagsPlaceholder}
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
                      {copy.imagesTitle}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-4">
                    <label className="block">
                      <span className="field-label">{copy.cover}</span>
                      <input
                        name="cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="field-file"
                      />
                      <span className="mt-1.5 block text-xs text-ink-muted">
                        {copy.coverNote}
                      </span>
                    </label>

                    <label className="block">
                      <span className="field-label">{copy.gallery}</span>
                      <input
                        name="images"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="field-file"
                      />
                      <span className="mt-1.5 block text-xs text-ink-muted">
                        {copy.galleryNote}
                      </span>
                    </label>
                  </div>
                </section>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-[2.5px] border-ink bg-paper-deep/40 p-5 sm:p-6">
                <span className="text-xs text-ink-muted">{copy.footerNote}</span>
                <button type="submit" className="btn btn-primary px-7">
                  {copy.footerSubmit}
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
