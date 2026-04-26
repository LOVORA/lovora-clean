import { listManagedBuiltInCharacters } from "@/lib/character-admin";
import {
  createSupabaseStorageSigner,
  resolveCharacterImageMap,
} from "@/lib/character-image-assets";
import { createClient } from "@/lib/supabase/server";

type CharacterImageRow = {
  character_id: string | null;
  storage_bucket?: string | null;
  storage_path?: string | null;
  public_url: string | null;
  is_primary?: boolean | null;
  image_type?: string | null;
  created_at?: string | null;
};

type ResolveImageMapArgs = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  characterIds: string[];
  fallbackByCharacterId?: Map<string, string | null>;
  userId?: string | null;
};

export async function resolvePrimaryImageMap({
  supabase,
  characterIds,
  fallbackByCharacterId,
  userId,
}: ResolveImageMapArgs) {
  if (characterIds.length === 0) {
    return new Map<string, string>();
  }

  let query = supabase
    .from("character_images")
    .select(
      "character_id, storage_bucket, storage_path, public_url, is_primary, image_type, created_at",
    )
    .in("character_id", characterIds)
    .order("created_at", { ascending: false });

  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query;

  if (error || !data) {
    return new Map<string, string>();
  }

  return resolveCharacterImageMap({
    rows: data as CharacterImageRow[],
    signUrl: createSupabaseStorageSigner(supabase as never),
    fallbackByCharacterId,
  });
}

export async function resolveBuiltInFallbackMap(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const managed = await listManagedBuiltInCharacters(supabase as never);
  return new Map(
    managed.map((character) => [character.slug, character.image ?? null] as const),
  );
}
