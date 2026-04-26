import Link from "next/link";
import { notFound } from "next/navigation";
import CharacterListGrid from "@/components/characters/character-list-grid";
import FollowButton from "@/components/engagement/follow-button";
import { getCustomCharacterVisibility } from "@/lib/character-admin";
import { mapCharacterListItemsToCardViews } from "@/lib/character-builder/list-item-mappers";
import {
  buildPopularityScore,
  getCharacterTargetKey,
  getCommunityPublicStats,
  getCreatorProfileSummaries,
  getUserFollowSet,
  listUserFavoriteKeySet,
  readCreatorDisplayNameFromPayload,
} from "@/lib/engagement";
import { resolvePrimaryImageMap } from "@/lib/image-resolver";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ userId: string }>;
};

function isPublicCharacter(payload: Record<string, unknown> | null): boolean {
  if (!payload) return false;
  return payload.visibility === "public";
}

export default async function CommunityCreatorPage({ params }: PageProps) {
  const { userId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: rowsRaw, error } = await supabase
    .from("custom_characters")
    .select("id, slug, name, headline, description, tags, payload, primary_image_url, updated_at, user_id")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = ((rowsRaw ?? []) as Array<{
    id: string;
    slug: string;
    name: string;
    headline: string | null;
    description: string | null;
    tags: string[] | null;
    payload: Record<string, unknown> | null;
    primary_image_url?: string | null;
    updated_at: string | null;
    user_id: string | null;
  }>).filter(
    (row) =>
      isPublicCharacter(row.payload) &&
      getCustomCharacterVisibility(row.payload).showInCommunityList,
  );

  if (rows.length === 0) {
    notFound();
  }

  const imageMap = await resolvePrimaryImageMap({
    supabase,
    characterIds: rows.map((row) => row.id),
    fallbackByCharacterId: new Map(
      rows.map((row) => [row.id, row.primary_image_url ?? null] as const),
    ),
  });

  const stats = await getCommunityPublicStats({
    client: supabase as never,
    customCharacterIds: rows.map((row) => row.id),
  });
  const favoriteKeySet =
    user
      ? await listUserFavoriteKeySet({
          client: supabase as never,
          userId: user.id,
        }).catch(() => new Set<string>())
      : new Set<string>();
  const followSet =
    user
      ? await getUserFollowSet({
          client: supabase as never,
          userId: user.id,
          creatorUserIds: [userId],
        }).catch(() => new Set<string>())
      : new Set<string>();
  const creatorSummaryMap = await getCreatorProfileSummaries({
    client: supabase as never,
    creatorUserIds: [userId],
    customCharacterRows: rows.map((row) => ({
      id: row.id,
      user_id: row.user_id ?? "",
    })),
  });
  const creator = creatorSummaryMap.get(userId);
  const creatorName =
    readCreatorDisplayNameFromPayload(rows[0]?.payload) ||
    creator?.displayName ||
    "Lovora creator";

  const items = mapCharacterListItemsToCardViews(
    rows.map((row) => {
      const likes = stats.likes.get(row.id) ?? 0;
      const favorites = stats.favorites.get(row.id) ?? 0;
      const chats = stats.chats.get(row.id) ?? 0;

      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        headline: row.headline,
        description: row.description,
        tags: row.tags,
        payload: row.payload,
        primaryImageUrl: imageMap.get(row.id) ?? null,
        source: "community" as const,
        chatHref: `/chat/custom/${row.slug}`,
        updatedAt: row.updated_at,
        storySummary: row.description ?? row.headline ?? "Public character ready to open.",
        initialFavorited: favoriteKeySet.has(
          getCharacterTargetKey({
            source: "community",
            customCharacterId: row.id,
          }),
        ),
        favoriteCount: favorites,
        creatorName,
        creatorHref: `/community/creator/${encodeURIComponent(userId)}`,
        likeCount: likes,
        chatCount: chats,
        popularityScore: buildPopularityScore({ likes, favorites, chats }),
      };
    }),
  );

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <section className="mb-10 rounded-[36px] border border-white/10 bg-[linear-gradient(135deg,rgba(59,130,246,0.12),rgba(255,255,255,0.04),rgba(217,70,239,0.10))] p-8 shadow-[0_24px_90px_rgba(0,0,0,0.26)]">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-cyan-100">
                Creator profile
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                {creatorName}
              </h1>
              <p className="mt-3 text-sm leading-7 text-white/62 md:text-base">
                Public catalog, favorite momentum, creator attribution, and a cleaner identity
                surface in one place.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/54">
                Browse this creator&apos;s published characters, track which ones are gaining
                traction, and follow the profile if the public lineup matches your taste.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs uppercase tracking-[0.18em] text-white/45">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                  {creator?.publishedCharacters ?? rows.length} published characters
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                  {creator?.followerCount ?? 0} followers
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                  {creator?.totalFavorites ?? 0} favorites
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                  {creator?.totalLikes ?? 0} likes
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <FollowButton
                creatorUserId={userId}
                initialFollowing={followSet.has(userId)}
                initialFollowerCount={creator?.followerCount ?? 0}
              />
              <Link
                href="/community"
                className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
              >
                Back to Community
              </Link>
            </div>
          </div>
        </section>

        <CharacterListGrid
          items={items}
          emptyTitle="No public characters"
          emptyDescription="This creator has not shared any public characters yet."
          ctaLabel="Open Card"
          hrefBase="/community"
        />
      </div>
    </main>
  );
}
