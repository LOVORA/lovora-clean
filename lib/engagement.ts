import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

type AnyClient = Pick<SupabaseClient<Database>, "from">;

export type CharacterEngagementSource = "professional" | "community" | "custom";

export type CharacterFavoriteTarget = {
  source: CharacterEngagementSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
};

export type CharacterPublicStats = {
  likes: number;
  favorites: number;
  chats: number;
  popularityScore: number;
};

export type CreatorProfileSummary = {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  followerCount: number;
  publishedCharacters: number;
  totalFavorites: number;
  totalLikes: number;
};

function clamp(value: number, min = 0, max = 100_000) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clean(value?: string | null) {
  return (value ?? "").trim();
}

function getBuiltInKey(slug: string) {
  return `professional:${slug}`;
}

function getCustomKey(source: CharacterEngagementSource, id: string) {
  return `${source}:${id}`;
}

export function getCharacterTargetKey(target: CharacterFavoriteTarget) {
  if (target.source === "professional") {
    const builtInSlug = clean(target.builtInCharacterSlug);
    if (builtInSlug) {
      return getBuiltInKey(builtInSlug);
    }

    return getCustomKey(target.source, clean(target.customCharacterId));
  }

  return getCustomKey(target.source, clean(target.customCharacterId));
}

export async function listUserFavorites(args: {
  client: AnyClient;
  userId: string;
}) {
  const { data, error } = await args.client
    .from("user_character_favorites")
    .select("source, built_in_character_slug, custom_character_id")
    .eq("user_id", args.userId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Array<{
    source: CharacterEngagementSource;
    built_in_character_slug: string | null;
    custom_character_id: string | null;
  }>;
}

export async function listUserFavoriteKeySet(args: {
  client: AnyClient;
  userId: string;
}) {
  const rows = await listUserFavorites(args);
  return new Set(
    rows
      .map((row) =>
        row.source === "professional"
          ? clean(row.built_in_character_slug)
            ? getBuiltInKey(clean(row.built_in_character_slug))
            : getCustomKey(row.source, clean(row.custom_character_id))
          : getCustomKey(row.source, clean(row.custom_character_id)),
      )
      .filter(Boolean),
  );
}

export async function getFavoriteCountMaps(args: {
  client: AnyClient;
  builtInSlugs?: string[];
  customCharacterIds?: string[];
}) {
  const builtInCounts = new Map<string, number>();
  const customCounts = new Map<string, number>();

  if (args.builtInSlugs && args.builtInSlugs.length > 0) {
    const { data, error } = await args.client
      .from("user_character_favorites")
      .select("built_in_character_slug")
      .eq("source", "professional")
      .in("built_in_character_slug", args.builtInSlugs);

    if (error) {
      throw new Error(error.message);
    }

    for (const row of data ?? []) {
      const slug = clean(
        (row as { built_in_character_slug?: string | null }).built_in_character_slug,
      );
      if (!slug) continue;
      builtInCounts.set(slug, (builtInCounts.get(slug) ?? 0) + 1);
    }
  }

  if (args.customCharacterIds && args.customCharacterIds.length > 0) {
    const { data, error } = await args.client
      .from("user_character_favorites")
      .select("custom_character_id")
      .in("custom_character_id", args.customCharacterIds);

    if (error) {
      throw new Error(error.message);
    }

    for (const row of data ?? []) {
      const id = clean((row as { custom_character_id?: string | null }).custom_character_id);
      if (!id) continue;
      customCounts.set(id, (customCounts.get(id) ?? 0) + 1);
    }
  }

  return { builtInCounts, customCounts };
}

export async function getCommunityPublicStats(args: {
  client: AnyClient;
  customCharacterIds: string[];
}) {
  const likes = new Map<string, number>();
  const favorites = new Map<string, number>();
  const chats = new Map<string, number>();

  if (args.customCharacterIds.length === 0) {
    return { likes, favorites, chats };
  }

  const [likeRows, favoriteRows, chatRows] = await Promise.all([
    args.client
      .from("character_likes")
      .select("custom_character_id")
      .in("custom_character_id", args.customCharacterIds),
    args.client
      .from("user_character_favorites")
      .select("custom_character_id")
      .in("custom_character_id", args.customCharacterIds),
    args.client
      .from("custom_conversations")
      .select("custom_character_id")
      .in("custom_character_id", args.customCharacterIds),
  ]);

  if (likeRows.error) throw new Error(likeRows.error.message);
  if (favoriteRows.error) throw new Error(favoriteRows.error.message);
  if (chatRows.error) throw new Error(chatRows.error.message);

  for (const row of likeRows.data ?? []) {
    const id = clean((row as { custom_character_id?: string | null }).custom_character_id);
    if (!id) continue;
    likes.set(id, (likes.get(id) ?? 0) + 1);
  }

  for (const row of favoriteRows.data ?? []) {
    const id = clean((row as { custom_character_id?: string | null }).custom_character_id);
    if (!id) continue;
    favorites.set(id, (favorites.get(id) ?? 0) + 1);
  }

  for (const row of chatRows.data ?? []) {
    const id = clean((row as { custom_character_id?: string | null }).custom_character_id);
    if (!id) continue;
    chats.set(id, (chats.get(id) ?? 0) + 1);
  }

  return { likes, favorites, chats };
}

export function buildPopularityScore(input: {
  likes: number;
  favorites: number;
  chats: number;
}) {
  return clamp(input.likes * 3 + input.favorites * 5 + input.chats * 2, 0, 99999);
}

export function buildQualityScore(input: {
  likes: number;
  favorites: number;
  chats: number;
}) {
  return clamp(input.likes * 2 + input.favorites * 6 + input.chats * 3, 0, 99999);
}

export async function getCreatorProfileSummaries(args: {
  client: AnyClient;
  creatorUserIds: string[];
  customCharacterRows: Array<{ id: string; user_id: string }>;
}) {
  const uniqueIds = Array.from(new Set(args.creatorUserIds.filter(Boolean)));
  const profiles = new Map<string, { displayName: string; avatarUrl: string | null }>();
  const followerCounts = new Map<string, number>();

  if (uniqueIds.length === 0) {
    return new Map<string, CreatorProfileSummary>();
  }

  const [{ data: profileRows, error: profileError }, { data: followRows, error: followError }] =
    await Promise.all([
      args.client
        .from("profiles")
        .select("id, display_name, avatar_url")
        .in("id", uniqueIds),
      args.client
        .from("creator_follows")
        .select("creator_user_id")
        .in("creator_user_id", uniqueIds),
    ]);

  if (profileError) throw new Error(profileError.message);
  if (followError) throw new Error(followError.message);

  for (const row of profileRows ?? []) {
    const record = row as {
      id?: string;
      display_name?: string | null;
      avatar_url?: string | null;
    };
    const id = clean(record.id);
    if (!id) continue;
    profiles.set(id, {
      displayName: clean(record.display_name) || "Lovora creator",
      avatarUrl: clean(record.avatar_url) || null,
    });
  }

  for (const row of followRows ?? []) {
    const id = clean((row as { creator_user_id?: string | null }).creator_user_id);
    if (!id) continue;
    followerCounts.set(id, (followerCounts.get(id) ?? 0) + 1);
  }

  const publishedCharactersByCreator = new Map<string, number>();
  for (const row of args.customCharacterRows) {
    const creatorId = clean(row.user_id);
    if (!creatorId) continue;
    publishedCharactersByCreator.set(
      creatorId,
      (publishedCharactersByCreator.get(creatorId) ?? 0) + 1,
    );
  }

  const customCharacterIds = args.customCharacterRows.map((row) => row.id);
  const { likes, favorites } = await getCommunityPublicStats({
    client: args.client,
    customCharacterIds,
  });

  const totals = new Map<
    string,
    { totalFavorites: number; totalLikes: number; publishedCharacters: number }
  >();

  for (const row of args.customCharacterRows) {
    const creatorId = clean(row.user_id);
    if (!creatorId) continue;
    const current = totals.get(creatorId) ?? {
      totalFavorites: 0,
      totalLikes: 0,
      publishedCharacters: 0,
    };
    current.totalFavorites += favorites.get(row.id) ?? 0;
    current.totalLikes += likes.get(row.id) ?? 0;
    current.publishedCharacters = publishedCharactersByCreator.get(creatorId) ?? 0;
    totals.set(creatorId, current);
  }

  const summaryMap = new Map<string, CreatorProfileSummary>();
  for (const id of uniqueIds) {
    const profile = profiles.get(id);
    const total = totals.get(id);
    summaryMap.set(id, {
      userId: id,
      displayName: profile?.displayName || "Lovora creator",
      avatarUrl: profile?.avatarUrl ?? null,
      followerCount: followerCounts.get(id) ?? 0,
      publishedCharacters: total?.publishedCharacters ?? 0,
      totalFavorites: total?.totalFavorites ?? 0,
      totalLikes: total?.totalLikes ?? 0,
    });
  }

  return summaryMap;
}

export async function getUserLikeSet(args: {
  client: AnyClient;
  userId: string;
  customCharacterIds: string[];
}) {
  if (args.customCharacterIds.length === 0) return new Set<string>();
  const { data, error } = await args.client
    .from("character_likes")
    .select("custom_character_id")
    .eq("user_id", args.userId)
    .in("custom_character_id", args.customCharacterIds);

  if (error) {
    throw new Error(error.message);
  }

  return new Set(
    (data ?? [])
      .map((row) => clean((row as { custom_character_id?: string | null }).custom_character_id))
      .filter(Boolean),
  );
}

export async function getUserFollowSet(args: {
  client: AnyClient;
  userId: string;
  creatorUserIds: string[];
}) {
  if (args.creatorUserIds.length === 0) return new Set<string>();
  const { data, error } = await args.client
    .from("creator_follows")
    .select("creator_user_id")
    .eq("user_id", args.userId)
    .in("creator_user_id", args.creatorUserIds);

  if (error) {
    throw new Error(error.message);
  }

  return new Set(
    (data ?? [])
      .map((row) => clean((row as { creator_user_id?: string | null }).creator_user_id))
      .filter(Boolean),
  );
}

export function getCreatorProfileHref(userId: string) {
  return `/community/creator/${encodeURIComponent(userId)}`;
}

export function readCreatorDisplayNameFromPayload(payload: unknown) {
  if (!isRecord(payload)) return "";
  if (typeof payload.publicCreatorName === "string" && clean(payload.publicCreatorName)) {
    return clean(payload.publicCreatorName);
  }
  return "";
}
