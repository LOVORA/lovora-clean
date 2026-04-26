import Link from "next/link";
import CharacterListGrid from "@/components/characters/character-list-grid";
import { getCustomCharacterVisibility } from "@/lib/character-admin";
import { mapCharacterListItemsToCardViews } from "@/lib/character-builder/list-item-mappers";
import {
  getCharacterTargetKey,
  getCreatorProfileHref,
  getCreatorProfileSummaries,
  getFavoriteCountMaps,
  listUserFavoriteKeySet,
  readCreatorDisplayNameFromPayload,
} from "@/lib/engagement";
import { buildCharacterImageMap } from "@/lib/image-storage";
import { createClient } from "@/lib/supabase/server";

type RawProfessionalCommunityRow = {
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
  public_url: string | null;
  is_primary?: boolean | null;
  image_type?: string | null;
  created_at?: string | null;
};

async function loadCommunityImageMap(
  supabase: Awaited<ReturnType<typeof createClient>>,
  characterIds: string[],
) {
  if (characterIds.length === 0) return new Map<string, string>();

  const { data, error } = await supabase
    .from("character_images")
    .select("character_id, public_url, is_primary, image_type, created_at")
    .in("character_id", characterIds)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return new Map<string, string>();
  }

  return buildCharacterImageMap(data as CharacterImageRow[]);
}

export default async function CharactersPage() {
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
    .limit(120);

  if (communityError) {
    throw new Error(communityError.message);
  }

  const professionalCommunityRows = ((communityRowsRaw ?? []) as RawProfessionalCommunityRow[]).filter(
    (row) =>
      row.payload?.visibility === "public" &&
      getCustomCharacterVisibility(row.payload).showInProfessionalList,
  );

  const communityImageMap = await loadCommunityImageMap(
    supabase,
    professionalCommunityRows.map((row) => row.id),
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
    customCharacterIds: professionalCommunityRows.map((row) => row.id),
  });
  const creatorSummaryMap = await getCreatorProfileSummaries({
    client: supabase as never,
    creatorUserIds: professionalCommunityRows.map((row) => row.user_id ?? "").filter(Boolean),
    customCharacterRows: professionalCommunityRows.map((row) => ({
      id: row.id,
      user_id: row.user_id ?? "",
    })),
  });

  const communityCards = professionalCommunityRows.map((row) => {
    const creatorName =
      readCreatorDisplayNameFromPayload(row.payload) ||
      (row.user_id ? creatorSummaryMap.get(row.user_id)?.displayName : null) ||
      null;

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      headline: row.headline?.trim() || "Community character selected for the main collection.",
      description:
        row.description?.trim() || row.headline?.trim() || "Public character ready to open.",
      tags: Array.isArray(row.tags) ? row.tags.filter((tag): tag is string => typeof tag === "string") : [],
      payload: row.payload,
      primaryImageUrl: communityImageMap.get(row.id) ?? row.primary_image_url ?? null,
      updatedAt: row.updated_at,
      source: "professional" as const,
      customCharacterId: row.id,
      detailHrefOverride: `/community/${row.slug}`,
      chatHref: `/chat/custom/${row.slug}`,
      creatorName,
      creatorHref: creatorName && row.user_id ? getCreatorProfileHref(row.user_id) : null,
      favoriteCount: customCounts.get(row.id) ?? 0,
      initialFavorited: favoriteKeySet.has(
        getCharacterTargetKey({
          source: "professional",
          customCharacterId: row.id,
        }),
      ),
    };
  });

  const characterCards = mapCharacterListItemsToCardViews(communityCards);

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="relative mb-10 overflow-hidden rounded-[38px] border border-white/10 bg-[linear-gradient(135deg,rgba(217,70,239,0.12),rgba(255,255,255,0.05),rgba(250,204,21,0.08))] p-8 shadow-[0_28px_100px_rgba(0,0,0,0.3)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,70,239,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(250,204,21,0.10),transparent_24%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <div className="inline-flex rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-fuchsia-200">
                Professional Characters
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                The site-managed collection
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/60 md:text-base">
                These are Lovora&apos;s editorial picks: public custom characters
                promoted by admin into the main professional collection.
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-xs uppercase tracking-[0.18em] text-white/45">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                  {characterCards.length} ready characters
                </span>
                <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-2 text-amber-100">
                  {communityCards.length} selected cards
                </span>
              </div>
            </div>

            <div className="rounded-[30px] border border-white/10 bg-black/25 p-5 backdrop-blur">
              <div className="text-[11px] uppercase tracking-[0.22em] text-amber-100/75">
                Collection note
              </div>
              <div className="mt-3 text-2xl font-semibold text-white">
                Curated, promoted, easy to trust
              </div>
              <p className="mt-3 text-sm leading-7 text-white/65">
                Only admin-picked public characters live here now. Once a card is
                selected for Professional, it leaves the normal Community feed.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/community"
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
                >
                  Community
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
        <CharacterListGrid
          items={characterCards}
          emptyEyebrow="Professional collection"
          emptyTitle="No professional characters yet"
          emptyDescription="Admin-selected public characters will appear here once they are promoted into the professional lineup."
        />
      </div>
    </main>
  );
}
