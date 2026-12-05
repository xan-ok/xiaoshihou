import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  AuthCard,
  AuthField,
  AuthFooterLink,
  AuthSubmit,
} from "@/components/auth-card";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    meta: "登录 · 小时候",
    watermark: "登录",
    title: "登录",
    description: "使用用户名和密码登录。当前版本只支持用户名，不使用邮箱。",
    deleted: "账号已注销。公开内容保留，作者显示为「已注销用户」。",
    noAccount: "还没有账号？",
    register: "注册一个",
    username: "用户名",
    password: "密码",
    submit: "登录",
  },
  "zh-tw": {
    meta: "登入 · 小時候",
    watermark: "登入",
    title: "登入",
    description: "使用使用者名稱和密碼登入。目前版本只支援使用者名稱，不使用電子郵件。",
    deleted: "帳號已註銷。公開內容保留，作者顯示為「已註銷使用者」。",
    noAccount: "還沒有帳號？",
    register: "註冊一個",
    username: "使用者名稱",
    password: "密碼",
    submit: "登入",
  },
  en: {
    meta: "Log in · Childhood",
    watermark: "Log in",
    title: "Log in",
    description:
      "Log in with your username and password. This version only supports usernames, not email.",
    deleted:
      "Account deleted. Public content remains, and the author is shown as “Deleted user”.",
    noAccount: "No account yet?",
    register: "Create one",
    username: "Username",
    password: "Password",
    submit: "Log in",
  },
} as const;

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata() {
  const locale = await getLocale();
  return { title: COPY[locale].meta };
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const user = await getSessionUser();
  if (user) redirect(`/${locale}`);

  const search = await searchParams;
  const error = readParam(search.error);
  const deleted = readParam(search.deleted) === "1";
  const nextParam = readParam(search.next);
  const next =
    nextParam?.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/";

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="relative overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-4 top-6 select-none font-serif text-[9rem] font-black leading-none text-ink/[0.04] sm:text-[13rem]"
          >
            {copy.watermark}
          </span>
          <div className="relative">
            <AuthCard
              title={copy.title}
              description={copy.description}
              error={error}
              notice={deleted ? copy.deleted : undefined}
              footer={
                <>
                  {copy.noAccount}{" "}
                  <AuthFooterLink href="/register">{copy.register}</AuthFooterLink>
                </>
              }
            >
              <form
                action="/api/v1/auth/login"
                method="post"
                className="space-y-4"
              >
                <input type="hidden" name="next" value={next} />
                <AuthField
                  label={copy.username}
                  name="username"
                  autoComplete="username"
                />
                <AuthField
                  label={copy.password}
                  name="password"
                  type="password"
                  autoComplete="current-password"
                />
                <AuthSubmit>{copy.submit}</AuthSubmit>
              </form>
            </AuthCard>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
