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

type RegisterPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "注册 · 小时候" };

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const user = await getSessionUser();
  if (user) redirect("/");

  const search = await searchParams;
  const error = readParam(search.error);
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
            className="pointer-events-none absolute -right-4 top-6 select-none font-serif text-[9rem] font-black leading-none text-ink/[0.04] sm:text-[13rem]"
          >
            注册
          </span>
          <div className="relative">
            <AuthCard
              title="注册"
              description="创建一个用户名即可参与投稿和补充。邮箱暂不采集，留作后续版本。"
              error={error}
              footer={
                <>
                  已经有账号？{" "}
                  <AuthFooterLink href="/login">直接登录</AuthFooterLink>
                </>
              }
            >
              <form
                action="/api/v1/auth/register"
                method="post"
                className="space-y-4"
              >
                <input type="hidden" name="next" value={next} />
                <AuthField
                  label="用户名"
                  name="username"
                  autoComplete="username"
                  hint="3–20 位中文、字母、数字或下划线，登录时区分大小写不敏感。"
                />
                <AuthField
                  label="密码"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  hint="至少 8 位，最多 72 位。"
                />
                <AuthField
                  label="确认密码"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                />
                <AuthSubmit>注册并登录</AuthSubmit>
              </form>
            </AuthCard>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
