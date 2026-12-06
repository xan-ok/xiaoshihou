import type { Locale } from "@/lib/i18n/config";

/** 头像菜单、个人中心标签与子页面标题共用的三语文案。 */
export const ACCOUNT_NAV = {
  "zh-cn": {
    menuLabel: "账号菜单",
    navAria: "个人中心分区",
    profile: "个人中心",
    inbox: "收件箱",
    submissions: "我的投稿",
    posts: "我的帖子",
    favorites: "旧藏",
    follows: "我追的",
    supplements: "我的补充",
    comments: "我的评论",
    logout: "退出",
    unread: "未读 {count} 封",
    meEyebrow: "MY ARCHIVE / 我的档案袋",
    meTitle: "个人中心",
    signedIn: "已登录：{name}",
    guestTitle: "先登录，再打开你的档案袋",
    guestBody: "个人中心里放着你的收件箱、投稿、帖子、旧藏、补充与评论。",
    guestAction: "去登录",
  },
  "zh-tw": {
    menuLabel: "帳號選單",
    navAria: "個人中心分區",
    profile: "個人中心",
    inbox: "收件匣",
    submissions: "我的投稿",
    posts: "我的貼文",
    favorites: "舊藏",
    follows: "我追的",
    supplements: "我的補充",
    comments: "我的留言",
    logout: "登出",
    unread: "未讀 {count} 封",
    meEyebrow: "MY ARCHIVE / 我的檔案袋",
    meTitle: "個人中心",
    signedIn: "已登入：{name}",
    guestTitle: "先登入，再打開你的檔案袋",
    guestBody: "個人中心裡放著你的收件匣、投稿、貼文、舊藏、補充與留言。",
    guestAction: "去登入",
  },
  en: {
    menuLabel: "Account menu",
    navAria: "Profile sections",
    profile: "Profile",
    inbox: "Inbox",
    submissions: "My submissions",
    posts: "My posts",
    favorites: "Saved",
    follows: "Following",
    supplements: "My supplements",
    comments: "My comments",
    logout: "Log out",
    unread: "{count} unread",
    meEyebrow: "MY ARCHIVE",
    meTitle: "Profile",
    signedIn: "Signed in: {name}",
    guestTitle: "Log in to open your archive",
    guestBody:
      "Your inbox, submissions, posts, saved items, supplements, and comments live here.",
    guestAction: "Log in",
  },
} as const;

export type AccountNavCopy = (typeof ACCOUNT_NAV)[Locale];

export function formatNav(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}
