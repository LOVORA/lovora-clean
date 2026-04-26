import Link from "next/link";
import CommunityBrowser from "@/components/community/community-browser";
import { getCustomCharacterVisibility } from "@/lib/character-admin";
import { mapCharacterListItemsToCardViews } from "@/lib/character-builder/list-item-mappers";
import {
  buildPopularityScore,
  buildQualityScore,
  getCharacterTargetKey,
  getCommunityPublicStats,
  getCreatorProfileHref,
  getCreatorProfileSummaries,
  listUserFavoriteKeySet,
  readCreatorDisplayNameFromPayload,
} from "@/lib/engagement";
import { resolvePrimaryImageMap } from "@/lib/image-resolver";
import { createClient } from "@/lib/supabase/server";

type RawCommunityCharacterRow = {
  id: string;
  slug: string;
  name: string;
  headline: string | null;
  description: string | null;
  tags: string[] | null;
  payload: Record<string, unknown> | null;
  primary_image_url: string | null;
  updated_at: string | null;
  user_id: string | null;
};

function isPublicCharacter(payload: Record<string, unknown> | null): boolean {
  if (!payload) return false;
  return payload.visibility === "public";
}

export default async function CommunityPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("custom_characters")
    .select(
      `
        id,
        slug,
        name,
        headline,
        description,
        tags,
        payload,
        primary_image_url,
        updated_at,
        user_id
      `,
    )
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = ((data ?? []) as RawCommunityCharacterRow[]).filter((row) => {
    if (!isPublicCharacter(row.payload)) return false;
    return getCustomCharacterVisibility(row.payload).showInCommunityList;
  });

  const imageMap = await resolvePrimaryImageMap({
    supabase,
    characterIds: rows.map((row) => row.id),
    fallbackByCharacterId: new Map(
      rows.map((row) => [row.id, row.primary_image_url ?? null] as const),
    ),
  });

  const { likes, favorites, chats } = await getCommunityPublicStats({
    client: supabase as never,
    customCharacterIds: rows.map((row) => row.id),
  });

  const creatorSummaryMap = await getCreatorProfileSummaries({
    client: supabase as never,
    creatorUserIds: rows.map((row) => row.user_id ?? "").filter(Boolean),
    customCharacterRows: rows.map((row) => ({
      id: row.id,
      user_id: row.user_id ?? "",
    })),
  });

  const favoriteKeySet =
    user
      ? await listUserFavoriteKeySet({
          client: supabase as never,
          userId: user.id,
        }).catch(() => new Set<string>())
      : new Set<string>();

  const items = mapCharacterListItemsToCardViews(
    rows.map((row) => {
      const creatorSummary = row.user_id ? creatorSummaryMap.get(row.user_id) : undefined;
      const favoriteTargetKey = getCharacterTargetKey({
        source: "community",
        customCharacterId: row.id,
      });
      const creatorName =
        readCreatorDisplayNameFromPayload(row.payload) ||
        creatorSummary?.displayName ||
        null;
      const likeCount = likes.get(row.id) ?? 0;
      const favoriteCount = favorites.get(row.id) ?? 0;
      const chatCount = chats.get(row.id) ?? 0;
      const qualityScore = buildQualityScore({
        likes: likeCount,
        favorites: favoriteCount,
        chats: chatCount,
      });
      const isFeatured = row.payload?.adminFeatured === true;

      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        headline: row.headline,
        description: row.description,
        tags: row.tags,
        payload: row.payload,
        primaryImageUrl: imageMap.get(row.id) ?? null,
        imageStatus: imageMap.get(row.id) ? "ready" : "none",
        visibility: "public",
        updatedAt: row.updated_at,
        source: "community" as const,
        storySummary: row.description ?? row.headline ?? "Public character ready to open.",
        chatHref: `/chat/custom/${row.slug}`,
        initialFavorited: favoriteKeySet.has(favoriteTargetKey),
        favoriteCount,
        creatorName,
        creatorHref:
          creatorName && row.user_id ? getCreatorProfileHref(row.user_id) : null,
        likeCount,
        chatCount,
        popularityScore: buildPopularityScore({
          likes: likeCount,
          favorites: favoriteCount,
          chats: chatCount,
        }),
        qualityScore,
        isFeatured,
      };
    }),
  );

  const featuredItems = items.filter((item) => item.isFeatured);
  const regularItems = items
    .filter((item) => !item.isFeatured)
    .sort((left, right) => {
      const leftScore = (left.qualityScore ?? 0) + (left.popularityScore ?? 0);
      const rightScore = (right.qualityScore ?? 0) + (right.popularityScore ?? 0);
      return rightScore - leftScore;
    });

  const featuredCreators = Array.from(creatorSummaryMap.values())
    .sort((left, right) => {
      const leftScore = left.totalFavorites * 5 + left.totalLikes * 3 + left.followerCount * 4;
      const rightScore =
        right.totalFavorites * 5 + right.totalLikes * 3 + right.followerCount * 4;
      return rightScore - leftScore;
    })
    .slice(0, 4);

  const builderV2Count = rows.filter((row) => row.payload?.builderV2 === true).length;
  const readyImageCount = items.filter((item) => item.imageUrl).length;

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="relative mb-10 overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(135deg,rgba(34,211,238,0.12),rgba(255,255,255,0.05),rgba(16,185,129,0.08))] p-8 shadow-[0_24px_90px_rgba(0,0,0,0.26)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_24%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-cyan-200">
                Community
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                Discover the public side of Lovora
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/60 md:text-base">
                Public character cards, live creator attribution, and early discovery signals now
                sit in one editorial browse flow.
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-xs uppercase tracking-[0.18em] text-white/45">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                  {items.length} community characters
                </span>
                <span className="rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-2 text-fuchsia-100">
                  {builderV2Count} studio-built profiles
                </span>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-emerald-100">
                  {readyImageCount} with ready avatars
                </span>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55">
                Featured cards are hand-promoted by Lovora admin curation and then ordered by
                public momentum from likes, favorites, and chat opens.
              </p>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-black/20 p-6 backdrop-blur">
              <div className="text-[11px] uppercase tracking-[0.22em] text-cyan-200/75">
                Discovery loop
              </div>
              <div className="mt-4 space-y-3 text-sm leading-7 text-white/68">
                <p>Favorite cards you want to keep close.</p>
                <p>Track creator momentum through likes, follows, and featured slots.</p>
                <p>Open a public card first, then move into chat only when the atmosphere feels right.</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/characters"
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
                >
                  Professional
                </Link>
                <Link
                  href="/my-characters"
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
                >
                  My Characters
                </Link>
              </div>
            </div>
          </div>
        </div>

        {featuredCreators.length > 0 ? (
          <section className="mb-10">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-cyan-200/75">
                  Featured creators
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  People shaping the public catalog
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {featuredCreators.map((creator) => (
                <Link
                  key={creator.userId}
                  href={getCreatorProfileHref(creator.userId)}
                  className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-[0_20px_60px_rgba(0,0,0,0.24)]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[18px] border border-white/10 bg-black/25 text-lg font-semibold text-white/85">
                      {creator.displayName.slice(0, 1)}
                    </div>
                    <div>
                      <div className="text-base font-semibold text-white">{creator.displayName}</div>
                      <div className="text-xs uppercase tracking-[0.18em] text-white/42">
                        Creator profile
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-[18px] border border-white/10 bg-black/20 px-3 py-3">
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">Published</div>
                      <div className="mt-2 text-white/82">{creator.publishedCharacters}</div>
                    </div>
                    <div className="rounded-[18px] border border-white/10 bg-black/20 px-3 py-3">
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">Followers</div>
                      <div className="mt-2 text-white/82">{creator.followerCount}</div>
                    </div>
                    <div className="rounded-[18px] border border-white/10 bg-black/20 px-3 py-3">
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">Favorites</div>
                      <div className="mt-2 text-white/82">{creator.totalFavorites}</div>
                    </div>
                    <div className="rounded-[18px] border border-white/10 bg-black/20 px-3 py-3">
                      <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">Likes</div>
                      <div className="mt-2 text-white/82">{creator.totalLikes}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {featuredItems.length > 0 ? (
          <section className="mb-10">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-fuchsia-200/75">
                  Featured
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-white">
                  Community highlights
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-white/58">
                  These cards sit above the main feed because they passed both editorial curation
                  and live community traction.
                </p>
              </div>
            </div>
            <CommunityBrowser items={featuredItems} />
          </section>
        ) : null}

        <CommunityBrowser items={regularItems} />
      </div>
    </main>
  );
}
