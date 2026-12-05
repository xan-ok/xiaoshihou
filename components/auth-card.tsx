import { LocaleLink } from "@/components/locale-link";
import { getLocale } from "@/lib/i18n/server";

const BRAND = {
  "zh-cn": "小时候",
  "zh-tw": "小時候",
  en: "Childhood",
} as const;

export async function AuthCard({
  title,
  description,
  error,
  notice,
  children,
  footer,
}: {
  title: string;
  description: string;
  error?: string;
  notice?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="border-[2.5px] border-ink bg-card shadow-hard-lg">
        <div className="flex items-center justify-between gap-3 border-b-[2.5px] border-ink bg-brick px-5 py-3 text-paper">
          <span className="font-mono text-[10px] font-bold tracking-[0.24em]">
            MEMBERS ONLY
          </span>
          <span className="font-serif text-sm font-black tracking-[0.15em]">
            {BRAND[locale]}
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <h1 className="font-serif text-3xl font-black text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>

          {error ? (
            <p role="alert" className="notice notice-danger mt-4">
              {error}
            </p>
          ) : null}

          {notice ? (
            <p role="status" className="notice notice-success mt-4">
              {notice}
            </p>
          ) : null}

          <div className="mt-6">{children}</div>
        </div>
      </div>
      <p className="mt-5 text-center text-sm text-ink-muted">{footer}</p>
    </div>
  );
}

export function AuthField({
  label,
  name,
  type = "text",
  autoComplete,
  required = true,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block text-sm text-ink">
      <span className="field-label">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        className="field"
      />
      {hint ? (
        <span className="mt-1.5 block text-xs leading-5 text-ink-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export function AuthCheck({
  id,
  name,
  children,
}: {
  id: string;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 border-2 border-ink bg-card p-3">
      <input
        id={id}
        name={name}
        type="checkbox"
        value="yes"
        required
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#b02a1c]"
      />
      <label htmlFor={id} className="cursor-pointer text-xs leading-6 text-ink-muted">
        {children}
      </label>
    </div>
  );
}

export function AuthSubmit({ children }: { children: React.ReactNode }) {
  return (
    <button type="submit" className="btn btn-primary w-full text-base">
      {children}
    </button>
  );
}

export function AuthFooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <LocaleLink
      href={href}
      className="inline-flex min-h-11 items-center align-middle font-bold text-brick underline decoration-2 underline-offset-4 hover:bg-mustard/40"
    >
      {children}
    </LocaleLink>
  );
}
