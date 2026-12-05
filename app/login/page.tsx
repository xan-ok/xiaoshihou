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

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "登录 · 小时候" };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getSessionUser();
  if (user) redirect("/");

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
            登录
          </span>
          <div className="relative">
            <AuthCard
              title="登录"
              description="使用用户名和密码登录。当前版本只支持用户名，不使用邮箱。"
              error={error}
              notice={
                deleted
                  ? "账号已注销。公开内容保留，作者显示为「已注销用户」。"
                  : undefined
              }
              footer={
                <>
                  还没有账号？{" "}
                  <AuthFooterLink href="/register">注册一个</AuthFooterLink>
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
                  label="用户名"
                  name="username"
                  autoComplete="username"
                />
                <AuthField
                  label="密码"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                />
                <AuthSubmit>登录</AuthSubmit>
              </form>
            </AuthCard>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
