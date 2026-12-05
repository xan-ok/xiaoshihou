import type { Metadata } from "next";
import { DeleteAccountCard } from "@/components/delete-account-card";
import { LocaleLink } from "@/components/locale-link";
import { ProfileEditor } from "@/components/profile-editor";
import { BadgeList, LevelProgressCard } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { ME_COPY } from "@/lib/me-copy";
import { getUserApprovedCount } from "@/lib/public-users";
import { publicImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.profile;
  return { title: meta.title, description: meta.description };
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ deleteError?: string }>;
}) {
  const [user, search, locale] = await Promise.all([
    getSessionUser(),
    searchParams,
    getLocale(),
  ]);

  if (!user) return null;

  const copy = ME_COPY[locale];
  const approvedCount = await getUserApprovedCount(user.id);

  return (
    <div className="space-y-8">
      {search.deleteError ? (
        <p role="alert" className="notice notice-danger">
          {copy.profile.deleteErrorPrefix}
          {search.deleteError}
        </p>
      ) : null}

      <ProfileEditor
        username={user.username}
        role={user.role}
        initialBio={user.bio ?? ""}
        initialAvatarUrl={
          user.avatarKey ? publicImageUrl(user.avatarKey) : null
        }
        initialBirthday={user.birthday}
      />

      <section
        aria-label={copy.profile.badgeAria}
        className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
      >
        <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-6">
          <span className="stamp text-ink-muted">{copy.profile.badgeStamp}</span>
          <h2 className="mt-2 font-serif text-2xl font-black text-ink">
            {copy.profile.badgeTitle}
          </h2>
          <div className="mt-4">
            <BadgeList
              birthday={user.birthday}
              approvedCount={approvedCount}
            />
          </div>
          <p className="mt-3 text-sm leading-6 text-ink-muted">
            {copy.profile.badgeNote}
          </p>
          <LocaleLink
            href={`/u/${encodeURIComponent(user.username)}`}
            className="mt-4 inline-flex min-h-11 items-center border-b-2 border-ink text-sm font-bold text-ink hover:border-brick hover:text-brick"
          >
            {copy.profile.viewPublic}
          </LocaleLink>
        </div>
        <LevelProgressCard approvedCount={approvedCount} />
      </section>

      <p className="border-2 border-dashed border-ink bg-card/60 p-4 text-sm leading-6 text-ink-muted">
        {copy.profile.navHint}
      </p>

      {user.role !== "admin" ? <DeleteAccountCard /> : null}
    </div>
  );
}
