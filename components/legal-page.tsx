import { LocaleLink } from "@/components/locale-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getLocale } from "@/lib/i18n/server";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_CONTACT_NOTE,
  LEGAL_DOC_EFFECTIVE_DATES,
  LEGAL_DOC_VERSIONS,
  LEGAL_OPERATOR_LABEL,
  readLegalDoc,
  type LegalDocKey,
} from "@/lib/legal";

const COPY = {
  "zh-cn": {
    breadcrumb: "面包屑",
    home: "首页",
    version: "版本 {version}",
    effective: "生效 {date}",
    contactTest: "测试配置：联系邮箱",
    contactTestSuffix: "为测试邮箱，{note}。",
    contents: "文档目录 / CONTENTS",
    contentsAria: "文档目录",
    footer:
      "本文档为站内公开版本。若与适用法律或正式签署文件冲突，以适用法律为准；涉及具体权利与义务时，请通过上方邮箱联系我们。",
  },
  "zh-tw": {
    breadcrumb: "麵包屑",
    home: "首頁",
    version: "版本 {version}",
    effective: "生效 {date}",
    contactTest: "測試設定：聯絡信箱",
    contactTestSuffix: "為測試信箱，{note}。",
    contents: "文件目錄 / CONTENTS",
    contentsAria: "文件目錄",
    footer:
      "本文件為站內公開版本。若與適用法律或正式簽署文件衝突，以適用法律為準；涉及具體權利與義務時，請透過上方信箱聯絡我們。",
  },
  en: {
    breadcrumb: "Breadcrumb",
    home: "Home",
    version: "Version {version}",
    effective: "Effective {date}",
    contactTest: "Test configuration: contact email",
    contactTestSuffix: "is a test address, {note}.",
    contents: "CONTENTS",
    contentsAria: "Document contents",
    footer:
      "This document is the public on-site version. If it conflicts with applicable law or a formally signed document, applicable law prevails; for specific rights and obligations, contact us at the email above.",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

type Block =
  | { type: "heading"; level: 2 | 3 | 4; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; lines: string[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "code"; text: string };

function renderInline(text: string, keyPrefix: string) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter(Boolean)
    .map((part, index) => {
      const key = `${keyPrefix}-${index}`;

      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={key} className="font-bold text-ink">
            {part.slice(2, -2)}
          </strong>
        );
      }

      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={key}
            className="border border-ink/30 bg-paper-deep px-1 py-0.5 font-mono text-[0.85em] text-ink"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      return <span key={key}>{part}</span>;
    });
}

function splitTableRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string) {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

function parseMarkdown(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;
  let section = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed || trimmed === "---") {
      index += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const collected: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        collected.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", text: collected.join("\n") });
      continue;
    }

    if (trimmed.startsWith("|")) {
      const tableLines: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        tableLines.push(lines[index]);
        index += 1;
      }
      const head = splitTableRow(tableLines[0]);
      const rows = tableLines
        .slice(1)
        .filter((row) => !isTableSeparator(row))
        .map(splitTableRow);
      blocks.push({ type: "table", head, rows });
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const level = heading[1].length;
      index += 1;
      if (level === 1) continue;
      section += 1;
      blocks.push({
        type: "heading",
        level: Math.min(level, 4) as 2 | 3 | 4,
        text: heading[2],
        id: `section-${section}`,
      });
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) {
        quoteLines.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", lines: quoteLines });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    const paragraph: string[] = [trimmed];
    index += 1;
    while (index < lines.length) {
      const next = lines[index].trim();
      if (
        !next ||
        next.startsWith("#") ||
        next.startsWith(">") ||
        next.startsWith("|") ||
        next.startsWith("```") ||
        /^[-*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next)
      ) {
        break;
      }
      paragraph.push(next);
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

function BlockView({ block }: { block: Block }) {
  if (block.type === "heading") {
    if (block.level === 2) {
      return (
        <h2
          id={block.id}
          className="scroll-mt-24 border-b-2 border-ink pb-2 font-serif text-2xl font-black text-ink sm:text-[1.7rem]"
        >
          {renderInline(block.text, block.id)}
        </h2>
      );
    }

    if (block.level === 3) {
      return (
        <h3
          id={block.id}
          className="scroll-mt-24 font-serif text-lg font-black text-ink sm:text-xl"
        >
          {renderInline(block.text, block.id)}
        </h3>
      );
    }

    return (
      <h4
        id={block.id}
        className="scroll-mt-24 font-mono text-xs font-bold tracking-[0.12em] text-ink-muted"
      >
        {renderInline(block.text, block.id)}
      </h4>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p className="text-sm leading-7 text-ink-muted sm:text-[15px]">
        {renderInline(block.text, block.text.slice(0, 12))}
      </p>
    );
  }

  if (block.type === "quote") {
    return (
      <div className="border-l-4 border-mustard bg-paper-deep/50 px-4 py-3">
        {block.lines.map((line, index) => (
          <p
            key={`${line.slice(0, 12)}-${index}`}
            className="text-sm leading-7 text-ink-muted first:mt-0 [&:not(:first-child)]:mt-1"
          >
            {renderInline(line, `quote-${index}`)}
          </p>
        ))}
      </div>
    );
  }

  if (block.type === "list") {
    const className =
      "space-y-1.5 pl-5 text-sm leading-7 text-ink-muted marker:font-bold marker:text-brick";
    const items = block.items.map((item, index) => (
      <li key={`${item.slice(0, 12)}-${index}`}>
        {renderInline(item, `item-${index}`)}
      </li>
    ));

    return block.ordered ? (
      <ol className={`list-decimal ${className}`}>{items}</ol>
    ) : (
      <ul className={`list-disc ${className}`}>{items}</ul>
    );
  }

  if (block.type === "table") {
    return (
      <div className="overflow-x-auto border-2 border-ink bg-card">
        <table className="table-ink min-w-[560px]">
          <thead>
            <tr>
              {block.head.map((cell, index) => (
                <th key={`head-${index}`}>{renderInline(cell, `th-${index}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`cell-${rowIndex}-${cellIndex}`}>
                    {renderInline(cell, `td-${rowIndex}-${cellIndex}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <pre className="overflow-x-auto border-2 border-ink bg-ink p-4 text-xs leading-6 text-paper">
      <code>{block.text}</code>
    </pre>
  );
}

export async function LegalPage({
  docKey,
  title,
  kicker,
  description,
}: {
  docKey: LegalDocKey;
  title: string;
  kicker: string;
  description: string;
}) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const blocks = parseMarkdown(readLegalDoc(docKey, locale));
  const sections = blocks.filter(
    (block): block is Extract<Block, { type: "heading" }> =>
      block.type === "heading" && block.level === 2,
  );

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <nav
            aria-label={copy.breadcrumb}
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <LocaleLink
              href="/"
              className="inline-flex min-h-11 items-center px-1 hover:text-brick"
            >
              {copy.home}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{title}</span>
          </nav>

          <header className="mt-4">
            <p className="eyebrow text-brick">{kicker}</p>
            <h1 className="mt-2 font-serif text-4xl font-black leading-[1.1] text-ink sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-muted">
              {description}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 font-mono text-[10px] font-bold tracking-[0.1em]">
                {format(copy.version, {
                  version: LEGAL_DOC_VERSIONS[docKey],
                })}
              </span>
              <span className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 font-mono text-[10px] font-bold tracking-[0.1em]">
                {format(copy.effective, {
                  date: LEGAL_DOC_EFFECTIVE_DATES[docKey],
                })}
              </span>
              <span className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 font-mono text-[10px] font-bold tracking-[0.1em]">
                {LEGAL_OPERATOR_LABEL[locale]}
              </span>
            </div>
            <p className="notice notice-muted mt-5">
              {copy.contactTest}{" "}
              <a
                href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                className="font-bold text-brick underline decoration-2 underline-offset-4"
              >
                {LEGAL_CONTACT_EMAIL}
              </a>{" "}
              {copy.contactTestSuffix.replace(
                "{note}",
                LEGAL_CONTACT_NOTE[locale],
              )}
            </p>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:items-start">
            <nav
              aria-label={copy.contentsAria}
              className="hidden border-2 border-ink bg-card p-4 shadow-hard-sm lg:sticky lg:top-24 lg:block"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
                {copy.contents}
              </p>
              <ol className="mt-3 space-y-0.5">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex min-h-11 items-center gap-2 text-xs font-semibold leading-5 text-ink-muted transition-colors hover:text-brick"
                    >
                      <span className="font-mono text-[10px] text-brick">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <article className="min-w-0 border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-8">
              <div className="space-y-5">
                {blocks.map((block, index) => (
                  <BlockView key={`${block.type}-${index}`} block={block} />
                ))}
              </div>

              <div className="mt-10 border-t-2 border-dashed border-ink/30 pt-4 text-xs leading-6 text-ink-muted">
                {copy.footer}
              </div>
            </article>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
