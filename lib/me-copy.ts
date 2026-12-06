import type { Locale } from "@/lib/i18n/config";

export const ME_COPY = {
  "zh-cn": {
    common: { count: "{count} 条" },
    meta: {
      profile: {
        title: "个人中心 · 小时候",
        description:
          "查看你的档案标签、公开主页，并管理账号资料。",
      },
      inbox: { title: "收件箱 · 小时候", description: "查看通知与管理员发来的站内信。" },
      submissions: {
        title: "我的投稿 · 小时候",
        description: "查看你提交的条目与审核状态。",
      },
      posts: { title: "我的帖子 · 小时候", description: "查看你在怀旧广场发布的帖子。" },
      favorites: { title: "我的旧藏 · 小时候", description: "查看你收藏的物件与帖子。" },
      follows: {
        title: "我追的 · 小时候",
        description: "查看你关注的条目、分类与年代。",
      },
      supplements: {
        title: "我的补充 · 小时候",
        description: "查看你提交的条目补充与审核状态。",
      },
      comments: { title: "我的评论 · 小时候", description: "查看你发表过的评论。" },
    },
    profile: {
      badgeAria: "我的档案标签",
      badgeStamp: "ARCHIVE BADGES",
      badgeTitle: "我的档案标签",
      badgeNote:
        "年代标签只由出生年份生成，不展示具体生日；等级标签只统计审核通过的投稿。",
      viewPublic: "查看我的公开主页 →",
      deleteErrorPrefix: "注销失败：",
      navHint:
        "从上方标签或头像菜单进入收件箱、投稿、帖子、旧藏、补充与评论。",
    },
    inbox: {
      tabsAria: "收件箱分类",
      notifications: "通知",
      system: "系统消息",
      notificationsUnread: "未读 {unread} 条 · 共 {total} 条",
      inboxUnread: "未读 {unread} 封 · 共 {total} 封",
      markAllRead: "全部标为已读",
      readMarked: "已标记为已读。",
      allReadMarked: "全部站内信已标记为已读。",
      allNotificationsRead: "全部通知已标记为已读。",
      read: "已读",
      unread: "未读",
      broadcast: "全站广播",
      markRead: "标记已读",
      empty: "收件箱还是空的。管理员发送的站内信会出现在这里。",
      notificationsEmpty:
        "还没有通知。有人评论、点赞、收藏或审核你的内容时，会出现在这里。",
    },
    submissions: {
      submittedPending:
        "投稿已提交，管理员审核通过后才会公开。可以在下方「我的投稿」查看状态。",
      emptyPrefix: "还没有投稿，去 ",
      emptyLink: "发布第一条",
      emptySuffix: "。",
      status: {
        draft: "草稿",
        pending: "待审核",
        published: "已发布",
        offline: "已下线",
      },
    },
    posts: {
      emptyPrefix: "还没有在广场发过帖子，去 ",
      emptyLink: "发一条往事",
      emptySuffix: "。",
      meta: "广场 · {date} · 看过 {views} · 记得 {likes} · 回应 {comments}",
      status: {
        visible: "已公开",
        hidden: "已隐藏",
        deleted: "已删除",
      },
    },
    favorites: {
      itemsTitle: "物件旧藏",
      postsTitle: "帖子旧藏",
      itemsEmptyPrefix: "还没有收进旧藏。去 ",
      itemsEmptyLink: "首页翻翻",
      itemsEmptySuffix: "，在详情页点「收进旧藏」。",
      postsEmptyPrefix: "还没有收进旧藏的帖子。去 ",
      postsEmptyLink: "怀旧广场",
      postsEmptySuffix: "逛逛，在帖子详情页点「收进旧藏」。",
      postMeta:
        "发帖人 {name} · 收于 {date} · 记得 {likes} · 回应 {comments}",
      savedBadge: "已收进旧藏",
    },
    follows: {
      empty: "还没有追更对象。在条目详情、分类或年代页面点「追更」。",
      type: { item: "条目", category: "分类", decade: "年代" },
      followedAt: "关注于 {date}",
      unavailable: "已不可见",
      cancel: "取消追更",
    },
    supplements: {
      empty: "还没有提交过补充。",
      approved: "已通过",
      pending: "待审核",
      rejected: "已拒绝",
    },
    comments: {
      empty: "还没有发表过评论。",
      hidden: "已隐藏",
      normal: "正常",
      imageComment: "（图片评论）",
    },
  },
  "zh-tw": {
    common: { count: "{count} 條" },
    meta: {
      profile: {
        title: "個人中心 · 小時候",
        description: "查看你的檔案標籤、公開主頁，並管理帳號資料。",
      },
      inbox: { title: "收件匣 · 小時候", description: "查看通知與管理員傳來的站內信。" },
      submissions: {
        title: "我的投稿 · 小時候",
        description: "查看你提交的條目與審核狀態。",
      },
      posts: { title: "我的貼文 · 小時候", description: "查看你在懷舊廣場發佈的貼文。" },
      favorites: { title: "我的舊藏 · 小時候", description: "查看你收藏的物件與貼文。" },
      follows: {
        title: "我追的 · 小時候",
        description: "查看你關注的條目、分類與年代。",
      },
      supplements: {
        title: "我的補充 · 小時候",
        description: "查看你提交的條目補充與審核狀態。",
      },
      comments: { title: "我的留言 · 小時候", description: "查看你發表過的留言。" },
    },
    profile: {
      badgeAria: "我的檔案標籤",
      badgeStamp: "ARCHIVE BADGES",
      badgeTitle: "我的檔案標籤",
      badgeNote:
        "年代標籤只由出生年份產生，不顯示具體生日；等級標籤只統計審核通過的投稿。",
      viewPublic: "查看我的公開主頁 →",
      deleteErrorPrefix: "註銷失敗：",
      navHint:
        "從上方標籤或帳號選單進入收件匣、投稿、貼文、舊藏、補充與留言。",
    },
    inbox: {
      tabsAria: "收件匣分類",
      notifications: "通知",
      system: "系統訊息",
      notificationsUnread: "未讀 {unread} 條 · 共 {total} 條",
      inboxUnread: "未讀 {unread} 封 · 共 {total} 封",
      markAllRead: "全部標為已讀",
      readMarked: "已標記為已讀。",
      allReadMarked: "全部站內信已標記為已讀。",
      allNotificationsRead: "全部通知已標記為已讀。",
      read: "已讀",
      unread: "未讀",
      broadcast: "全站廣播",
      markRead: "標記已讀",
      empty: "收件匣還是空的。管理員傳送的站內信會出現在這裡。",
      notificationsEmpty:
        "還沒有通知。有人留言、按讚、收藏或審核你的內容時，會出現在這裡。",
    },
    submissions: {
      submittedPending:
        "投稿已提交，管理員審核通過後才會公開。可以在下方「我的投稿」查看狀態。",
      emptyPrefix: "還沒有投稿，去 ",
      emptyLink: "發佈第一條",
      emptySuffix: "。",
      status: {
        draft: "草稿",
        pending: "待審核",
        published: "已發佈",
        offline: "已下線",
      },
    },
    posts: {
      emptyPrefix: "還沒有在廣場發過貼文，去 ",
      emptyLink: "發一則往事",
      emptySuffix: "。",
      meta: "廣場 · {date} · 看過 {views} · 記得 {likes} · 回應 {comments}",
      status: {
        visible: "已公開",
        hidden: "已隱藏",
        deleted: "已刪除",
      },
    },
    favorites: {
      itemsTitle: "物件舊藏",
      postsTitle: "貼文舊藏",
      itemsEmptyPrefix: "還沒有收進舊藏。去 ",
      itemsEmptyLink: "首頁翻翻",
      itemsEmptySuffix: "，在詳情頁點「收進舊藏」。",
      postsEmptyPrefix: "還沒有收進舊藏的貼文。去 ",
      postsEmptyLink: "懷舊廣場",
      postsEmptySuffix: "逛逛，在貼文詳情頁點「收進舊藏」。",
      postMeta:
        "發文者 {name} · 收於 {date} · 記得 {likes} · 回應 {comments}",
      savedBadge: "已收進舊藏",
    },
    follows: {
      empty: "還沒有追更對象。在條目詳情、分類或年代頁面點「追更」。",
      type: { item: "條目", category: "分類", decade: "年代" },
      followedAt: "關注於 {date}",
      unavailable: "已不可見",
      cancel: "取消追更",
    },
    supplements: {
      empty: "還沒有提交過補充。",
      approved: "已通過",
      pending: "待審核",
      rejected: "已拒絕",
    },
    comments: {
      empty: "還沒有發表過留言。",
      hidden: "已隱藏",
      normal: "正常",
      imageComment: "（圖片留言）",
    },
  },
  en: {
    common: { count: "{count} entries" },
    meta: {
      profile: {
        title: "Profile · Childhood",
        description: "See your archive badges, public profile, and account settings.",
      },
      inbox: { title: "Inbox · Childhood", description: "Notifications and messages sent by admins." },
      submissions: {
        title: "My submissions · Childhood",
        description: "See the entries you submitted and their review status.",
      },
      posts: {
        title: "My posts · Childhood",
        description: "Posts you published in the nostalgia plaza.",
      },
      favorites: {
        title: "Saved · Childhood",
        description: "Objects and posts you saved.",
      },
      follows: {
        title: "Following · Childhood",
        description: "Entries, categories, and decades you follow.",
      },
      supplements: {
        title: "My supplements · Childhood",
        description: "Supplements you submitted and their review status.",
      },
      comments: {
        title: "My comments · Childhood",
        description: "Comments you have published.",
      },
    },
    profile: {
      badgeAria: "My archive badges",
      badgeStamp: "ARCHIVE BADGES",
      badgeTitle: "My archive badges",
      badgeNote:
        "Decade badges come only from your birth year, never the exact date; level badges count approved submissions only.",
      viewPublic: "View my public profile →",
      deleteErrorPrefix: "Deletion failed: ",
      navHint:
        "Use the tabs above or the avatar menu to open your inbox, submissions, posts, saved items, supplements, and comments.",
    },
    inbox: {
      tabsAria: "Inbox categories",
      notifications: "Notifications",
      system: "System messages",
      notificationsUnread: "{unread} unread · {total} total",
      inboxUnread: "{unread} unread · {total} total",
      markAllRead: "Mark all as read",
      readMarked: "Marked as read.",
      allReadMarked: "All messages marked as read.",
      allNotificationsRead: "All notifications marked as read.",
      read: "Read",
      unread: "Unread",
      broadcast: "Broadcast",
      markRead: "Mark as read",
      empty: "Your inbox is empty. Messages sent by admins will appear here.",
      notificationsEmpty:
        "No notifications yet. Comments, likes, saves, and review results will appear here.",
    },
    submissions: {
      submittedPending:
        "Submitted. It becomes public after an admin approves it. Check its status under “My submissions” below.",
      emptyPrefix: "No submissions yet. ",
      emptyLink: "Publish your first",
      emptySuffix: ".",
      status: {
        draft: "Draft",
        pending: "Pending",
        published: "Published",
        offline: "Offline",
      },
    },
    posts: {
      emptyPrefix: "You have not posted in the plaza yet. ",
      emptyLink: "Share a memory",
      emptySuffix: ".",
      meta: "Plaza · {date} · {views} views · {likes} likes · {comments} replies",
      status: {
        visible: "Public",
        hidden: "Hidden",
        deleted: "Deleted",
      },
    },
    favorites: {
      itemsTitle: "Saved objects",
      postsTitle: "Saved posts",
      itemsEmptyPrefix: "Nothing saved yet. Browse the ",
      itemsEmptyLink: "home page",
      itemsEmptySuffix: " and tap “Save” on a detail page.",
      postsEmptyPrefix: "No saved posts yet. Visit the ",
      postsEmptyLink: "Plaza",
      postsEmptySuffix: " and tap “Save” on a post.",
      postMeta: "By {name} · saved {date} · {likes} likes · {comments} replies",
      savedBadge: "Saved",
    },
    follows: {
      empty:
        "Nothing followed yet. Tap “Follow” on an entry, category, or decade page.",
      type: { item: "Entry", category: "Category", decade: "Decade" },
      followedAt: "Followed {date}",
      unavailable: "No longer visible",
      cancel: "Unfollow",
    },
    supplements: {
      empty: "No supplements submitted yet.",
      approved: "Approved",
      pending: "Pending review",
      rejected: "Rejected",
    },
    comments: {
      empty: "No comments yet.",
      hidden: "Hidden",
      normal: "Normal",
      imageComment: "(image comment)",
    },
  },
} as const;

export type MeCopy = (typeof ME_COPY)[Locale];

export function formatMe(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}
