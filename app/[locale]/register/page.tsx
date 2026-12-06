import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  AuthCard,
  AuthCheck,
  AuthField,
  AuthFooterLink,
  AuthSubmit,
} from "@/components/auth-card";
import {
  LEGAL_PRIVACY_VERSION,
  LEGAL_TERMS_VERSION,
} from "@/lib/legal";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

type RegisterPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    meta: "注册 · 小时候",
    watermark: "注册",
    title: "注册",
    description:
      "创建一个用户名即可参与投稿和补充。邮箱暂不采集，留作后续版本。注册前请阅读并同意站内协议。",
    hasAccount: "已经有账号？",
    login: "直接登录",
    username: "用户名",
    usernameHint: "3–20 位中文、字母、数字或下划线，登录时区分大小写不敏感。",
    password: "密码",
    passwordHint: "至少 8 位，最多 72 位。",
    confirm: "确认密码",
    agreePrefix: "我已阅读并同意 ",
    terms: "《用户协议》",
    and: " 与 ",
    privacy: "《隐私政策》",
    agreeSuffix: "，同意本站按协议处理我主动提交的内容与资料。",
    age: "我确认已满 14 周岁；未满 18 周岁时，已在监护人同意和指导下使用本站。",
    version:
      "同意记录版本：协议 {terms} · 隐私 {privacy} · 提交注册时记录同意时间",
    submit: "注册并登录",
  },
  "zh-tw": {
    meta: "註冊 · 小時候",
    watermark: "註冊",
    title: "註冊",
    description:
      "建立一個使用者名稱即可參與投稿和補充。電子郵件暫不收集，留作後續版本。註冊前請閱讀並同意站內協議。",
    hasAccount: "已經有帳號？",
    login: "直接登入",
    username: "使用者名稱",
    usernameHint: "3–20 位中文、字母、數字或底線，登入時區分大小寫不敏感。",
    password: "密碼",
    passwordHint: "至少 8 位，最多 72 位。",
    confirm: "確認密碼",
    agreePrefix: "我已閱讀並同意 ",
    terms: "《使用者協議》",
    and: " 與 ",
    privacy: "《隱私政策》",
    agreeSuffix: "，同意本站依協議處理我主動提交的內容與資料。",
    age: "我確認已滿 14 週歲；未滿 18 週歲時，已在監護人同意和指導下使用本站。",
    version:
      "同意記錄版本：協議 {terms} · 隱私 {privacy} · 提交註冊時記錄同意時間",
    submit: "註冊並登入",
  },
  en: {
    meta: "Sign up · Childhood",
    watermark: "Sign up",
    title: "Sign up",
    description:
      "Create a username to submit entries and supplements. Email is not collected yet and is reserved for a later version. Please read and agree to the site policies before registering.",
    hasAccount: "Already have an account?",
    login: "Log in",
    username: "Username",
    usernameHint:
      "3–20 Chinese characters, letters, digits, or underscores. Login is case-insensitive.",
    password: "Password",
    passwordHint: "At least 8 and at most 72 characters.",
    confirm: "Confirm password",
    agreePrefix: "I have read and agree to the ",
    terms: "Terms of Service",
    and: " and ",
    privacy: "Privacy Policy",
    agreeSuffix:
      ", and consent to the site processing the content and data I submit.",
    age: "I confirm I am at least 14 years old; if under 18, I use this site with guardian consent and guidance.",
    version:
      "Consent versions: terms {terms} · privacy {privacy} · consent time is recorded on registration",
    submit: "Sign up and log in",
  },
} as const;

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata() {
  const locale = await getLocale();
  return { title: COPY[locale].meta };
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const user = await getSessionUser();
  if (user) redirect(`/${locale}`);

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
            {copy.watermark}
          </span>
          <div className="relative">
            <AuthCard
              title={copy.title}
              description={copy.description}
              error={error}
              footer={
                <>
                  {copy.hasAccount}{" "}
                  <AuthFooterLink href="/login">{copy.login}</AuthFooterLink>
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
                  label={copy.username}
                  name="username"
                  autoComplete="username"
                  hint={copy.usernameHint}
                />
                <AuthField
                  label={copy.password}
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  hint={copy.passwordHint}
                />
                <AuthField
                  label={copy.confirm}
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                />

                <div className="space-y-2.5">
                  <AuthCheck id="agreeTerms" name="agreeTerms">
                    {copy.agreePrefix}
                    <a
                      href={`/${locale}/terms`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-brick underline decoration-2 underline-offset-4"
                    >
                      {copy.terms}
                    </a>
                    {copy.and}
                    <a
                      href={`/${locale}/privacy`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-brick underline decoration-2 underline-offset-4"
                    >
                      {copy.privacy}
                    </a>
                    {copy.agreeSuffix}
                  </AuthCheck>
                  <AuthCheck id="ageConfirmed" name="ageConfirmed">
                    {copy.age}
                  </AuthCheck>
                </div>

                <p className="font-mono text-[10px] leading-5 tracking-[0.08em] text-ink-muted">
                  {copy.version
                    .replace("{terms}", LEGAL_TERMS_VERSION)
                    .replace("{privacy}", LEGAL_PRIVACY_VERSION)}
                </p>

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
