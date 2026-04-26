import HomeCharacterBrowser from "@/components/home/home-character-browser";
import ChatFirstHero from "@/components/home/chat-first-hero";
import { getCustomCharacterVisibility } from "@/lib/character-admin";
import {
  createSupabaseStorageSigner,
  resolveCharacterImageMap,
} from "@/lib/character-image-assets";
import { mapCharacterListItemsToCardViews } from "@/lib/character-builder/list-item-mappers";
import {
  buildPopularityScore,
  getCharacterTargetKey,
  getCommunityPublicStats,
  getCreatorProfileHref,
  getCreatorProfileSummaries,
  getFavoriteCountMaps,
  listUserFavoriteKeySet,
  readCreatorDisplayNameFromPayload,
} from "@/lib/engagement";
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

type CharacterImageRow = {
  character_id: string | null;
  storage_bucket?: string | null;
  storage_path?: string | null;
  public_url: string | null;
  is_primary?: boolean | null;
  image_type?: string | null;
  created_at?: string | null;
};

function stableHeroRank(input: string) {
  let value = 0;

  for (let index = 0; index < input.length; index += 1) {
    value = (value * 31 + input.charCodeAt(index)) % 1000003;
  }

  return value;
}

function isPublicCharacter(payload: Record<string, unknown> | null) {
  return payload?.visibility === "public";
}

async function loadCommunityImageMap(
  supabase: Awaited<ReturnType<typeof createClient>>,
  characterIds: string[],
) {
  if (characterIds.length === 0) return new Map<string, string>();

  const { data, error } = await supabase
    .from("character_images")
    .select(
      "character_id, storage_bucket, storage_path, public_url, is_primary, image_type, created_at",
    )
    .in("character_id", characterIds)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return new Map<string, string>();
  }

  return resolveCharacterImageMap({
    rows: data as CharacterImageRow[],
    signUrl: createSupabaseStorageSigner(supabase as never),
  });
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: communityRowsRaw, error: communityError } = await supabase
    .from("custom_characters")
    .select(
      "id, slug, name, headline, description, tags, payload, primary_image_url, updated_at, user_id",
    )
    .order("updated_at", { ascending: false })
    .limit(48);

  if (communityError) {
    throw new Error(communityError.message);
  }

  const allPublicRows = ((communityRowsRaw ?? []) as RawCommunityCharacterRow[]).filter((row) =>
    isPublicCharacter(row.payload),
  );
  const professionalRows = allPublicRows.filter(
    (row) => getCustomCharacterVisibility(row.payload).showInProfessionalList,
  );
  const communityRows = allPublicRows.filter(
    (row) => getCustomCharacterVisibility(row.payload).showInCommunityList,
  );

  const communityImageMap = await loadCommunityImageMap(
    supabase,
    [...professionalRows, ...communityRows].map((row) => row.id),
  );
  const favoriteKeySet =
    user
      ? await listUserFavoriteKeySet({
          client: supabase as never,
          userId: user.id,
        }).catch(() => new Set<string>())
      : new Set<string>();
  const { customCounts } = await getFavoriteCountMaps({
    client: supabase as never,
    customCharacterIds: [...professionalRows.slice(0, 6), ...communityRows.slice(0, 6)].map(
      (row) => row.id,
    ),
  });
  const communityStats = await getCommunityPublicStats({
    client: supabase as never,
    customCharacterIds: communityRows.map((row) => row.id),
  });
  const creatorSummaryMap = await getCreatorProfileSummaries({
    client: supabase as never,
    creatorUserIds: [...professionalRows, ...communityRows]
      .map((row) => row.user_id ?? "")
      .filter(Boolean),
    customCharacterRows: [...professionalRows, ...communityRows].map((row) => ({
      id: row.id,
      user_id: row.user_id ?? "",
    })),
  });

  const professionalItems = professionalRows.slice(0, 6).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    headline: row.headline,
    description: row.description,
    tags: row.tags,
    payload: row.payload,
    primaryImageUrl: communityImageMap.get(row.id) ?? row.primary_image_url ?? null,
    source: "professional" as const,
    customCharacterId: row.id,
    detailHrefOverride: `/community/${row.slug}`,
    chatHref: `/chat/custom/${row.slug}`,
    updatedAt: row.updated_at,
    storySummary: row.description ?? row.headline ?? "Professional character ready to open.",
    initialFavorited: favoriteKeySet.has(
      getCharacterTargetKey({
        source: "professional",
        customCharacterId: row.id,
      }),
    ),
    favoriteCount: customCounts.get(row.id) ?? 0,
    creatorName:
      readCreatorDisplayNameFromPayload(row.payload) ||
      (row.user_id ? creatorSummaryMap.get(row.user_id)?.displayName : null) ||
      null,
    creatorHref: row.user_id ? getCreatorProfileHref(row.user_id) : null,
    likeCount: communityStats.likes.get(row.id) ?? 0,
    chatCount: communityStats.chats.get(row.id) ?? 0,
    popularityScore: buildPopularityScore({
      likes: communityStats.likes.get(row.id) ?? 0,
      favorites: communityStats.favorites.get(row.id) ?? 0,
      chats: communityStats.chats.get(row.id) ?? 0,
    }),
  }));

  const communityItems = communityRows.slice(0, 6).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    headline: row.headline,
    description: row.description,
    tags: row.tags,
    payload: row.payload,
    primaryImageUrl: communityImageMap.get(row.id) ?? row.primary_image_url ?? null,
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
    favoriteCount: customCounts.get(row.id) ?? 0,
    creatorName:
      readCreatorDisplayNameFromPayload(row.payload) ||
      (row.user_id ? creatorSummaryMap.get(row.user_id)?.displayName : null) ||
      null,
    creatorHref: row.user_id ? getCreatorProfileHref(row.user_id) : null,
    likeCount: communityStats.likes.get(row.id) ?? 0,
    chatCount: communityStats.chats.get(row.id) ?? 0,
    popularityScore: buildPopularityScore({
      likes: communityStats.likes.get(row.id) ?? 0,
      favorites: communityStats.favorites.get(row.id) ?? 0,
      chats: communityStats.chats.get(row.id) ?? 0,
    }),
  }));

  const browseItems = mapCharacterListItemsToCardViews([
    ...professionalItems,
    ...communityItems,
  ]);
  const professionalHeroItems = mapCharacterListItemsToCardViews(professionalItems)
    .sort((left, right) => stableHeroRank(left.id) - stableHeroRank(right.id))
    .slice(0, 4)
    .map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      imageUrl: item.imageUrl ?? null,
      detailHref: item.detailHref,
      chatHref: item.chatHref,
    }));

  return (
    <main className="min-h-screen bg-[#06070b] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-10">
        <ChatFirstHero
          items={professionalHeroItems}
          professionalCount={professionalItems.length}
          communityCount={communityItems.length}
        />

        <section className="mt-10">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-pink-200/70">
                Start here
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
                Pick a character and get into the scene.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-white/58 md:text-base">
              Browse if you want, but do not wait for the perfect choice. A strong first chat usually starts with one good card and one clear line.
            </p>
          </div>

          <HomeCharacterBrowser items={browseItems} />
          <div className="mt-6 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/58">
            AI can make mistakes. Lovora is still in beta.
          </div>
        </section>
      </div>
    </main>
  );
}
