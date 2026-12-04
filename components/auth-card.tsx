import Link from "next/link";

export function AuthCard({
  title,
  description,
  error,
  children,
  footer,
}: {
  title: string;
  description: string;
  error?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
        <h1 className="font-serif text-2xl text-ink sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-brick/30 bg-brick/5 px-3 py-2 text-sm text-brick"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-4 text-center text-sm text-ink-muted">{footer}</p>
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
      <span className="mb-1.5 block text-ink-muted">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
      />
      {hint ? (
        <span className="mt-1 block text-xs text-ink-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export function AuthSubmit({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep"
    >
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
    <Link href={href} className="text-brick hover:underline">
      {children}
    </Link>
  );
}
