import { getLocale } from "@/lib/i18n/server";
import { publicImageUrl } from "@/lib/storage";

const COPY = {
  "zh-cn": { avatar: "的头像", fallbackAvatar: "的默认头像", fallback: "小" },
  "zh-tw": { avatar: "的頭像", fallbackAvatar: "的預設頭像", fallback: "小" },
  en: { avatar: "'s avatar", fallbackAvatar: "'s default avatar", fallback: "?" },
} as const;

type AvatarProps = {
  username: string;
  avatarKey: string | null;
  size?: number;
  className?: string;
};

export async function Avatar({
  username,
  avatarKey,
  size = 40,
  className = "",
}: AvatarProps) {
  const locale = await getLocale();
  const copy = COPY[locale];

  if (avatarKey) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={publicImageUrl(avatarKey)}
        alt={`${username}${copy.avatar}`}
        width={size}
        height={size}
        loading="lazy"
        className={`shrink-0 rounded-full border-2 border-ink object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={`${username}${copy.fallbackAvatar}`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mustard font-serif font-black text-ink ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {username.trim().slice(0, 1).toUpperCase() || copy.fallback}
    </span>
  );
}
