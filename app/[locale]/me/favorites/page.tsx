import type { Metadata } from "next";
import { ItemCard } from "@/components/item-card";
import { LocaleLink } from "@/components/locale-link";
import { MeEmpty, MeSectionHeading, meFormatDate } from "@/components/me-section";
import { getSessionUser } from "@/lib/auth/session";
import { listFavoriteItems } from "@/lib/favorites";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";
import { listFavoritePosts } from "@/lib/posts";
import { displayUsername } from "@/lib/user-display";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.favorites;
  return { title: meta.title, description: meta.description };
}

export default async function FavoritesPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const [favoriteItems, favoritePosts] = await Promise.all([
    listFavoriteItems(user.id),
    listFavoritePosts(user.id),
  ]);

  return (
    <div className="space-y-9">
      <section id="my-favorites" aria-labelledby="my-favorites">
        <MeSectionHeading
          id="my-favorites"
          index="03"
          title={navCopy.favorites}
          count={formatMe(copy.common.count, { count: favoriteItems.length })}
        />
        <p className="mt-2 font-mono text-[10px] font-bold tracking-[0.14em] text-ink-muted">
          {copy.favorites.itemsTitle}
        </p>

        {favoriteItems.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteItems.map((item, index) => (
              <ItemCard key={item.id} item={item} index={index} />
            ))}
          </div>
        ) : (
          <MeEmpty>
            {copy.favorites.itemsEmptyPrefix}
            <LocaleLink
              href="/"
              className="font-bold text-brick underline decoration-2 underline-offset-4"
            >
              {copy.favorites.itemsEmptyLink}
            </LocaleLink>
            {copy.favorites.itemsEmptySuffix}
          </MeEmpty>
        )}
      </section>

      <section id="my-post-favorites" aria-labelledby="my-post-favorites">
        <h2
          id="my-post-favorites"
          className="border-b-2 border-ink pb-2 font-serif text-xl font-black text-ink"
        >
          {copy.favorites.postsTitle}
        </h2>
        {favoritePosts.length > 0 ? (
          <ul className="mt-3 space-y-3">
            {favoritePosts.map((post) => (
              <li key={post.id} className="ledger-row">
                <div className="min-w-0 flex-1">
                  <LocaleLink
                    href={`/plaza/${post.id}`}
                    className="block truncate font-bold text-ink hover:text-brick"
                  >
                    {post.title}
                  </LocaleLink>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {formatMe(copy.favorites.postMeta, {
                      name: displayUsername(post.username, post.deletedAt, locale),
                      date: meFormatDate(post.favoritedAt, locale),
                      likes: post.likeCount,
                      comments: post.commentCount,
                    })}
                  </p>
                </div>
                <span className="shrink-0 border-2 border-ink bg-mustard px-2 py-0.5 text-[10px] font-bold text-ink">
                  {copy.favorites.savedBadge}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <MeEmpty>
            {copy.favorites.postsEmptyPrefix}
            <LocaleLink
              href="/plaza"
              className="font-bold text-brick underline decoration-2 underline-offset-4"
            >
              {copy.favorites.postsEmptyLink}
            </LocaleLink>
            {copy.favorites.postsEmptySuffix}
          </MeEmpty>
        )}
      </section>
    </div>
  );
}
