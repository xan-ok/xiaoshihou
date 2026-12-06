import {
  detectLocale,
  isLocale,
  LOCALE_COOKIE,
  type Locale,
} from "./config";

/** 从 Route Handler / Server Action 的 Request 头里取当前语言。 */
export function localeFromRequest(request: Request): Locale {
  const header = request.headers.get("x-locale");
  if (isLocale(header)) return header;

  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LOCALE_COOKIE}=`))
    ?.slice(LOCALE_COOKIE.length + 1);

  return detectLocale({
    cookie: cookie ? decodeURIComponent(cookie) : null,
    country: request.headers.get("cf-ipcountry"),
    acceptLanguage: request.headers.get("accept-language"),
  });
}

type MessagePair = { "zh-tw": string; en: string };

/**
 * 表单回跳 / 重定向查询参数里的用户可见消息。key 为简体原文，
 * 英文与繁体在这里统一维护；未收录的消息保留原文，便于发现遗漏。
 */
const API_MESSAGES: Record<string, MessagePair> = {
  不能封禁管理员账号: {
    "zh-tw": "不能封禁管理員帳號",
    en: "Admin accounts cannot be banned",
  },
  两次输入的密码不一致: {
    "zh-tw": "兩次輸入的密碼不一致",
    en: "The two passwords do not match",
  },
  两次输入的新密码不一致: {
    "zh-tw": "兩次輸入的新密碼不一致",
    en: "The two new passwords do not match",
  },
  个人介绍格式不合法: {
    "zh-tw": "個人介紹格式不合法",
    en: "The bio format is invalid",
  },
  主介绍不能为空: {
    "zh-tw": "主介紹不能為空",
    en: "The main introduction cannot be empty",
  },
  "主介绍长度需为 1–10000 字": {
    "zh-tw": "主介紹長度需為 1–10000 字",
    en: "The main introduction must be 1–10000 characters",
  },
  举报对象不合法: {
    "zh-tw": "檢舉對象不合法",
    en: "Invalid report target",
  },
  举报对象不存在: {
    "zh-tw": "檢舉對象不存在",
    en: "The report target does not exist",
  },
  举报对象不存在或已不可见: {
    "zh-tw": "檢舉對象不存在或已不可見",
    en: "The report target does not exist or is no longer visible",
  },
  举报已提交管理员会尽快处理: {
    "zh-tw": "檢舉已送出，管理員會盡快處理",
    en: "Report submitted. Admins will review it soon.",
  },
  "仅支持 jpg、png、webp 图片": {
    "zh-tw": "僅支援 jpg、png、webp 圖片",
    en: "Only jpg, png, and webp images are supported",
  },
  你已举报过该内容请等待处理: {
    "zh-tw": "你已檢舉過該內容，請等待處理",
    en: "You have already reported this content; please wait for review",
  },
  内容包含不适宜发布的敏感词请修改后再提交: {
    "zh-tw": "內容包含不適宜發布的敏感詞，請修改後再提交。",
    en: "The content contains words that are not suitable for publication. Please revise and try again.",
  },
  分类不合法: { "zh-tw": "分類不合法", en: "Invalid category" },
  "单个别名不能超过 120 字": {
    "zh-tw": "單個別名不能超過 120 字",
    en: "Each alias must be at most 120 characters",
  },
  "单个标签不能超过 40 字": {
    "zh-tw": "單個標籤不能超過 40 字",
    en: "Each tag must be at most 40 characters",
  },
  "单条评论最多 9 张图片": {
    "zh-tw": "單條評論最多 9 張圖片",
    en: "A comment can contain at most 9 images",
  },
  "反馈内容需为 5–2000 字": {
    "zh-tw": "回饋內容需為 5–2000 字",
    en: "Feedback must be 5–2000 characters",
  },
  反馈过于频繁请稍后再试: {
    "zh-tw": "回饋過於頻繁，請稍後再試",
    en: "Too much feedback. Please try again later.",
  },
  发布失败请稍后重试: {
    "zh-tw": "發布失敗，請稍後重試",
    en: "Failed to publish. Please try again later.",
  },
  发帖暂仅支持表单提交: {
    "zh-tw": "發文暫僅支援表單提交",
    en: "Posts currently support form submission only",
  },
  发帖过于频繁请稍后再试: {
    "zh-tw": "發文過於頻繁，請稍後再試",
    en: "You are posting too often. Please try again later.",
  },
  发送方式不合法: {
    "zh-tw": "傳送方式不合法",
    en: "Invalid send method",
  },
  只能删除自己发布的帖子: {
    "zh-tw": "只能刪除自己發布的貼文",
    en: "You can only delete your own posts",
  },
  只能删除自己的评论: {
    "zh-tw": "只能刪除自己的評論",
    en: "You can only delete your own comments",
  },
  合并失败: { "zh-tw": "合併失敗", en: "Merge failed" },
  "名称长度需为 2–120 字": {
    "zh-tw": "名稱長度需為 2–120 字",
    en: "The name must be 2–120 characters",
  },
  图片上传失败: {
    "zh-tw": "圖片上傳失敗",
    en: "Image upload failed",
  },
  图片不能超过5MB: {
    "zh-tw": "圖片不能超過 5MB",
    en: "Images must be at most 5MB",
  },
  图片处理后超过5MB: {
    "zh-tw": "圖片處理後超過 5MB",
    en: "The processed image exceeds 5MB",
  },
  图片文件为空: {
    "zh-tw": "圖片檔案為空",
    en: "The image file is empty",
  },
  "图片最多 9 张": {
    "zh-tw": "圖片最多 9 張",
    en: "At most 9 images",
  },
  地区不合法: { "zh-tw": "地區不合法", en: "Invalid region" },
  头像上传失败: {
    "zh-tw": "頭像上傳失敗",
    en: "Avatar upload failed",
  },
  头像保存失败请稍后重试: {
    "zh-tw": "頭像儲存失敗，請稍後重試",
    en: "Failed to save the avatar. Please try again later.",
  },
  "图片不能超过 5MB": {
    "zh-tw": "圖片不能超過 5MB",
    en: "Images must be at most 5MB",
  },
  "图片处理后超过 5MB": {
    "zh-tw": "圖片處理後超過 5MB",
    en: "The processed image exceeds 5MB",
  },
  封面更新失败: {
    "zh-tw": "封面更新失敗",
    en: "Failed to update the cover",
  },
  已删除的评论不能恢复: {
    "zh-tw": "已刪除的評論不能恢復",
    en: "Deleted comments cannot be restored",
  },
  已注销账号不能封禁或解封: {
    "zh-tw": "已註銷帳號不能封禁或解封",
    en: "Deleted accounts cannot be banned or unbanned",
  },
  "帖子 ID 格式不合法": {
    "zh-tw": "貼文 ID 格式不合法",
    en: "Invalid post ID",
  },
  帖子不存在: { "zh-tw": "貼文不存在", en: "The post does not exist" },
  帖子不存在或已删除: {
    "zh-tw": "貼文不存在或已刪除",
    en: "The post does not exist or has been deleted",
  },
  年代参数不合法: {
    "zh-tw": "年代參數不合法",
    en: "Invalid decade parameter",
  },
  年代范围不合法: {
    "zh-tw": "年代範圍不合法",
    en: "Invalid year range",
  },
  当前密码不正确: {
    "zh-tw": "目前密碼不正確",
    en: "The current password is incorrect",
  },
  感谢反馈我们会尽快查看: {
    "zh-tw": "感謝回饋，我們會盡快查看",
    en: "Thanks for the feedback. We will review it soon.",
  },
  投稿失败请稍后再试: {
    "zh-tw": "投稿失敗，請稍後再試",
    en: "Submission failed. Please try again later.",
  },
  投稿暂仅支持表单提交: {
    "zh-tw": "投稿暫僅支援表單提交",
    en: "Submissions currently support form submission only",
  },
  "摘要不能超过 280 字": {
    "zh-tw": "摘要不能超過 280 字",
    en: "The summary must be at most 280 characters",
  },
  操作过于频繁请稍后再试: {
    "zh-tw": "操作過於頻繁，請稍後再試",
    en: "Too many requests. Please try again later.",
  },
  收藏操作不合法: {
    "zh-tw": "收藏操作不合法",
    en: "Invalid favorite action",
  },
  数据库不可用: {
    "zh-tw": "資料庫不可用",
    en: "The database is unavailable",
  },
  文件不存在: { "zh-tw": "檔案不存在", en: "The file does not exist" },
  "新密码需为 12–72 位": {
    "zh-tw": "新密碼需為 12–72 位",
    en: "The new password must be 12–72 characters",
  },
  未找到该用户或账号已注销: {
    "zh-tw": "找不到該使用者，或帳號已註銷",
    en: "User not found or the account is deleted",
  },
  "条目 ID 格式不合法": {
    "zh-tw": "條目 ID 格式不合法",
    en: "Invalid entry ID",
  },
  条目不存在: { "zh-tw": "條目不存在", en: "The entry does not exist" },
  条目查询失败: {
    "zh-tw": "條目查詢失敗",
    en: "Failed to load the entry",
  },
  查询参数不合法: {
    "zh-tw": "查詢參數不合法",
    en: "Invalid query parameters",
  },
  "标题长度需为 2–120 字": {
    "zh-tw": "標題長度需為 2–120 字",
    en: "The title must be 2–120 characters",
  },
  "标题需为 1–120 字": {
    "zh-tw": "標題需為 1–120 字",
    en: "The title must be 1–120 characters",
  },
  "正文长度需为 1–5000 字": {
    "zh-tw": "正文長度需為 1–5000 字",
    en: "The body must be 1–5000 characters",
  },
  "正文需为 1–2000 字": {
    "zh-tw": "正文需為 1–2000 字",
    en: "The body must be 1–2000 characters",
  },
  没有可保存的资料: {
    "zh-tw": "沒有可儲存的資料",
    en: "There is nothing to save",
  },
  注册失败请稍后再试: {
    "zh-tw": "註冊失敗，請稍後再試",
    en: "Registration failed. Please try again later.",
  },
  注销账号: { "zh-tw": "註銷帳號", en: "Delete account" },
  点赞操作不合法: {
    "zh-tw": "按讚操作不合法",
    en: "Invalid like action",
  },
  追更操作不合法: {
    "zh-tw": "追更操作不合法",
    en: "Invalid follow action",
  },
  追更对象不合法: {
    "zh-tw": "追更對象不合法",
    en: "Invalid follow target",
  },
  追更对象不存在: {
    "zh-tw": "追更對象不存在",
    en: "The follow target does not exist",
  },
  状态不合法: { "zh-tw": "狀態不合法", en: "Invalid status" },
  状态仅支持待审核上架或下线: {
    "zh-tw": "狀態僅支援待審核、上架或下線",
    en: "Status must be pending, published, or offline",
  },
  生日格式不合法: {
    "zh-tw": "生日格式不合法",
    en: "Invalid birthday format",
  },
  生日需为1900年至今的有效日期: {
    "zh-tw": "生日需為 1900 年至今的有效日期",
    en: "Birthday must be a valid date from 1900 to today",
  },
  用户举报请选择封禁或驳回: {
    "zh-tw": "使用者檢舉請選擇封禁或駁回",
    en: "For user reports, choose ban or reject",
  },
  用户名包含不适宜的词请更换: {
    "zh-tw": "使用者名稱包含不適宜的詞，請更換",
    en: "The username contains unsuitable words. Please choose another.",
  },
  用户名或密码不正确: {
    "zh-tw": "使用者名稱或密碼不正確",
    en: "Incorrect username or password",
  },
  "用户名需为 3–20 位中文、字母、数字或下划线": {
    "zh-tw": "使用者名稱需為 3–20 位中文、字母、數字或底線",
    en: "Username must be 3–20 Chinese characters, letters, digits, or underscores",
  },
  目标内容不存在: {
    "zh-tw": "目標內容不存在",
    en: "The target content does not exist",
  },
  目标内容不存在或已被处理: {
    "zh-tw": "目標內容不存在或已被處理",
    en: "The target content does not exist or has already been handled",
  },
  目标条目已经被合并: {
    "zh-tw": "目標條目已經被合併",
    en: "The target entry has already been merged",
  },
  目标条目必须处于上架状态: {
    "zh-tw": "目標條目必須處於上架狀態",
    en: "The target entry must be published",
  },
  管理员封禁: { "zh-tw": "管理員封禁", en: "Banned by admin" },
  联系邮箱格式不正确: {
    "zh-tw": "聯絡信箱格式不正確",
    en: "Invalid contact email format",
  },
  "补充内容需为 1–1000 字": {
    "zh-tw": "補充內容需為 1–1000 字",
    en: "The supplement must be 1–1000 characters",
  },
  补充图片上传失败: {
    "zh-tw": "補充圖片上傳失敗",
    en: "Supplement image upload failed",
  },
  "补充图片最多 6 张": {
    "zh-tw": "補充圖片最多 6 張",
    en: "At most 6 supplement images",
  },
  补充提交失败请稍后再试: {
    "zh-tw": "補充提交失敗，請稍後再試",
    en: "Failed to submit the supplement. Please try again later.",
  },
  "评分需为 1–10 的整数": {
    "zh-tw": "評分需為 1–10 的整數",
    en: "The rating must be an integer from 1 to 10",
  },
  "评论 ID 格式不合法": {
    "zh-tw": "評論 ID 格式不合法",
    en: "Invalid comment ID",
  },
  评论不存在: { "zh-tw": "評論不存在", en: "The comment does not exist" },
  评论不存在或已删除: {
    "zh-tw": "評論不存在或已刪除",
    en: "The comment does not exist or has been deleted",
  },
  "评论不能超过 2000 字": {
    "zh-tw": "評論不能超過 2000 字",
    en: "Comments must be at most 2000 characters",
  },
  评论暂仅支持表单提交: {
    "zh-tw": "評論暫僅支援表單提交",
    en: "Comments currently support form submission only",
  },
  评论过于频繁请稍后再试: {
    "zh-tw": "評論過於頻繁，請稍後再試",
    en: "You are commenting too often. Please try again later.",
  },
  "评论长度需为 1–1000 字": {
    "zh-tw": "評論長度需為 1–1000 字",
    en: "Comments must be 1–1000 characters",
  },
  该条目已经合并: {
    "zh-tw": "該條目已經合併",
    en: "The entry has already been merged",
  },
  该用户名已被占用: {
    "zh-tw": "該使用者名稱已被使用",
    en: "That username is already taken",
  },
  该用户已注销无法封禁: {
    "zh-tw": "該使用者已註銷，無法封禁",
    en: "This user has deleted their account and cannot be banned",
  },
  该账号已被封禁如有疑问请联系管理员: {
    "zh-tw": "該帳號已被封禁，如有疑問請聯絡管理員",
    en: "This account is banned. Contact an admin if you have questions.",
  },
  请先登录: { "zh-tw": "請先登入", en: "Please log in first" },
  请先阅读并同意用户协议和隐私政策: {
    "zh-tw": "請先閱讀並同意《使用者協議》和《隱私政策》",
    en: "Please read and agree to the Terms of Service and Privacy Policy",
  },
  "请填写 1–500 字的举报说明": {
    "zh-tw": "請填寫 1–500 字的檢舉說明",
    en: "Please provide 1–500 characters of details",
  },
  请填写接收人用户名: {
    "zh-tw": "請填寫收件人使用者名稱",
    en: "Please enter the recipient's username",
  },
  请填写评论或上传图片: {
    "zh-tw": "請填寫評論或上傳圖片",
    en: "Please write a comment or upload an image",
  },
  请求来源不合法: {
    "zh-tw": "請求來源不合法",
    en: "Invalid request origin",
  },
  请确认已满14周岁后再注册: {
    "zh-tw": "請確認已滿 14 週歲後再註冊",
    en: "Please confirm you are at least 14 years old before registering",
  },
  请输入当前密码: {
    "zh-tw": "請輸入目前密碼",
    en: "Please enter your current password",
  },
  请选择举报原因: {
    "zh-tw": "請選擇檢舉原因",
    en: "Please choose a report reason",
  },
  请选择反馈类型: {
    "zh-tw": "請選擇回饋類型",
    en: "Please choose a feedback type",
  },
  请选择另一个有效条目: {
    "zh-tw": "請選擇另一個有效條目",
    en: "Please choose another valid entry",
  },
  请选择头像图片: {
    "zh-tw": "請選擇頭像圖片",
    en: "Please choose an avatar image",
  },
  请选择正确的分类: {
    "zh-tw": "請選擇正確的分類",
    en: "Please choose a valid category",
  },
  请选择正确的地区: {
    "zh-tw": "請選擇正確的地區",
    en: "Please choose a valid region",
  },
  附属图上传失败: {
    "zh-tw": "附屬圖上傳失敗",
    en: "Additional image upload failed",
  },
  "附属图最多 6 张": {
    "zh-tw": "附屬圖最多 6 張",
    en: "At most 6 additional images",
  },
  需要管理员权限: {
    "zh-tw": "需要管理員權限",
    en: "Admin permission required",
  },
  "管理员账号不可自助注销": {
    "zh-tw": "管理員帳號不可自助註銷",
    en: "Admin accounts cannot delete themselves",
  },
  注销失败请稍后再试: {
    "zh-tw": "註銷失敗，請稍後再試",
    en: "Account deletion failed. Please try again later.",
  },
};

function normalizeKey(message: string) {
  return message
    .replace(/[，。！：、；]/g, "")
    .replace(/[「」《》""'']/g, "")
    .replace(/\s+/g, "");
}

const NORMALIZED: Record<string, MessagePair> = Object.fromEntries(
  Object.entries(API_MESSAGES).map(([key, value]) => [normalizeKey(key), value]),
);

function translateDynamic(locale: Locale, message: string): string | null {
  let match = /个人介绍不能超过 (\d+) 字/.exec(message);
  if (match) {
    return locale === "zh-tw"
      ? `個人介紹不能超過 ${match[1]} 字`
      : `The bio must be at most ${match[1]} characters`;
  }

  match = /密码长度需为 (\d+)–(\d+) 位/.exec(message);
  if (match) {
    return locale === "zh-tw"
      ? `密碼長度需為 ${match[1]}–${match[2]} 位`
      : `The password must be ${match[1]}–${match[2]} characters`;
  }

  match = /已存在条目「(.+)」，请先搜索并选择已有条目/.exec(message);
  if (match) {
    return locale === "zh-tw"
      ? `已存在條目「${match[1]}」，請先搜尋並選擇已有條目`
      : `An entry titled “${match[1]}” already exists. Search and choose the existing entry first.`;
  }

  match = /请输入「(.+)」并勾选确认/.exec(message);
  if (match) {
    return locale === "zh-tw"
      ? `請輸入「${match[1]}」並勾選確認`
      : `Type “${match[1]}” and check the confirmation box`;
  }

  return null;
}

export function translateApiMessage(locale: Locale, message: string): string {
  if (locale === "zh-cn" || !message) return message;

  const direct = API_MESSAGES[message];
  if (direct) return direct[locale];

  const normalized = NORMALIZED[normalizeKey(message)];
  if (normalized) return normalized[locale];

  return translateDynamic(locale, message) ?? message;
}

export function apiMessage(request: Request, message: string): string {
  return translateApiMessage(localeFromRequest(request), message);
}
