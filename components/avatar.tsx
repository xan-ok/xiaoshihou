import { publicImageUrl } from "@/lib/storage";

type AvatarProps = {
  username: string;
  avatarKey: string | null;
  size?: number;
  className?: string;
};

export function Avatar({
  username,
  avatarKey,
  size = 40,
  className = "",
}: AvatarProps) {
  if (avatarKey) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={publicImageUrl(avatarKey)}
        alt={`${username} 的头像`}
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
      aria-label={`${username} 的默认头像`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mustard font-serif font-black text-ink ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {username.trim().slice(0, 1).toUpperCase() || "小"}
    </span>
  );
}
