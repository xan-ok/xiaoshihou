const categories = [
  {
    key: "used",
    char: "用",
    title: "用的",
    description: "器物、家电与日常家什",
    hint: "搪瓷缸、缝纫机、老风扇",
  },
  {
    key: "play",
    char: "玩",
    title: "玩的",
    description: "玩具、线下游戏与红白机",
    hint: "弹珠、沙包、小霸王",
  },
  {
    key: "eat",
    char: "吃",
    title: "吃的",
    description: "零食、冷饮与校门口的味道",
    hint: "冰棍、辣条、麦乳精",
  },
  {
    key: "watch",
    char: "听",
    title: "看的听的",
    description: "动画、儿歌与老广告",
    hint: "西游记、黑猫警长、广告歌",
  },
];

const eras = ["1950s", "1960s", "1970s", "1980s", "1990s", "2000s"];

const foundations = [
  {
    title: "数据地基",
    body: "物品、别名、图片、标签、补充、评论与图片表已完成建模，并预留评论能力。",
  },
  {
    title: "接口健康",
    body: "统一响应结构与健康检查接口已就绪，后续业务接口沿用同一套约定。",
  },
  {
    title: "下一步",
    body: "M2 将开放浏览与搜索；登录、投稿、评论与后台上传仍待后续里程碑授权。",
  },
];

export default function Home() {
  return (
    <>
      <header className="border-b border-line bg-paper/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-2xl font-semibold tracking-wide text-brick">
              小时候
            </span>
            <span className="hidden text-sm text-ink-muted sm:inline">
              老物件与旧时光
            </span>
          </div>
          <span className="rounded-full border border-line bg-card px-3 py-1 text-xs text-ink-muted">
            M1 · 地基版
          </span>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pt-16">
          <p className="text-xs tracking-[0.3em] text-brick">
            MEMORY ARCHIVE
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl md:text-6xl">
            把旧时光，<br className="sm:hidden" />一件件留下来
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-ink-muted sm:text-lg">
            记录有年代感的老物件、玩过的游戏、吃过的零食和听过的声音。浏览免登录，投稿与补充将在后续版本开放。
          </p>
          <div className="mt-8 flex flex-wrap gap-2" aria-label="年代范围">
            {eras.map((era) => (
              <span
                key={era}
                className="rounded-full border border-line bg-card px-3 py-1 font-mono text-xs text-ink-muted"
              >
                {era}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            主叙事为 80、90 后童年，覆盖 1950–2005。
          </p>
        </section>

        <section
          aria-labelledby="categories-title"
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="categories-title"
              className="font-serif text-2xl text-ink sm:text-3xl"
            >
              四个抽屉
            </h2>
            <p className="text-sm text-ink-muted">固定分类，标签横向关联</p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <article
                key={category.key}
                className="rounded-2xl border border-line bg-card p-6 transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-paper font-serif text-2xl text-brick ring-1 ring-line"
                  aria-hidden="true"
                >
                  {category.char}
                </div>
                <h3 className="mt-5 font-serif text-xl text-ink">
                  {category.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  {category.description}
                </p>
                <p className="mt-4 text-xs leading-5 text-ink-muted">
                  {category.hint}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
            {foundations.map((item) => (
              <div key={item.title}>
                <h2 className="font-serif text-lg text-ink">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-serif text-xl text-ink">检查服务状态</h2>
              <p className="mt-1 text-sm text-ink-muted">
                M1 仅开放健康检查接口，返回数据库连通性与响应耗时。
              </p>
            </div>
            <a
              href="/api/v1/health"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep"
            >
              查看 /api/v1/health
            </a>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-sm text-ink-muted sm:px-6">
        <div className="flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p>小时候 · 怀旧主题网站</p>
          <p>当前阶段：M1 框架与数据模型（未开放投稿）</p>
        </div>
      </footer>
    </>
  );
}
