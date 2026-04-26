import { apiError, apiOk } from "@/lib/api-response";
import type { CharacterEngagementSource } from "@/lib/engagement";
import { logger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase/server";

function clean(value?: string | null) {
  return (value ?? "").trim();
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return apiError({ status: 401, error: "Authentication required.", errorCode: "AUTH_REQUIRED" });
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw) {
      return apiError({ status: 400, error: "Invalid request body.", errorCode: "INVALID_REQUEST_BODY" });
    }

    const source =
      raw.source === "professional" || raw.source === "community" || raw.source === "custom"
        ? (raw.source as CharacterEngagementSource)
        : null;

    if (!source) {
      return apiError({ status: 400, error: "Invalid source.", errorCode: "FAVORITE_INVALID_SOURCE" });
    }

    const builtInCharacterSlug =
      source === "professional" && typeof raw.builtInCharacterSlug === "string"
        ? clean(raw.builtInCharacterSlug)
        : "";
    const customCharacterId =
      typeof raw.customCharacterId === "string" ? clean(raw.customCharacterId) : "";
    const professionalUsesCustomTarget =
      source === "professional" && !builtInCharacterSlug && Boolean(customCharacterId);

    if (
      (source === "professional" && !builtInCharacterSlug && !customCharacterId) ||
      (source !== "professional" && !customCharacterId)
    ) {
      return apiError({ status: 400, error: "Character target is required.", errorCode: "FAVORITE_TARGET_REQUIRED" });
    }

    const existingBuilder =
      source === "professional" && !professionalUsesCustomTarget
        ? supabase
            .from("user_character_favorites")
            .select("id")
            .eq("user_id", user.id)
            .eq("source", source)
            .eq("built_in_character_slug", builtInCharacterSlug)
        : supabase
            .from("user_character_favorites")
            .select("id")
            .eq("user_id", user.id)
            .eq("source", source)
            .eq("custom_character_id", customCharacterId);

    const { data: existing, error: existingError } = await existingBuilder.maybeSingle();
    if (existingError) {
      return apiError({ status: 500, error: existingError.message, errorCode: "FAVORITE_LOOKUP_FAILED" });
    }

    let favorited = false;

    if (existing?.id) {
      const { error } = await supabase
        .from("user_character_favorites")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", user.id);
      if (error) {
        return apiError({ status: 500, error: error.message, errorCode: "FAVORITE_DELETE_FAILED" });
      }
      favorited = false;
    } else {
      const { error } = await supabase.from("user_character_favorites").insert({
        user_id: user.id,
        source,
        built_in_character_slug:
          source === "professional" && !professionalUsesCustomTarget
            ? builtInCharacterSlug
            : null,
        custom_character_id:
          source === "professional" && !professionalUsesCustomTarget
            ? null
            : customCharacterId,
      });
      if (error) {
        return apiError({ status: 500, error: error.message, errorCode: "FAVORITE_INSERT_FAILED" });
      }
      favorited = true;
    }

    const admin = createAdminClient();
    const countBuilder =
      source === "professional" && !professionalUsesCustomTarget
        ? admin
            .from("user_character_favorites")
            .select("*", { count: "exact", head: true })
            .eq("source", source)
            .eq("built_in_character_slug", builtInCharacterSlug)
        : admin
            .from("user_character_favorites")
            .select("*", { count: "exact", head: true })
            .eq("source", source)
            .eq("custom_character_id", customCharacterId);
    const { count, error: countError } = await countBuilder;
    if (countError) {
      return apiError({ status: 500, error: countError.message, errorCode: "FAVORITE_COUNT_FAILED" });
    }

    return apiOk({
      favorited,
      favoriteCount: count ?? 0,
    });
  } catch (error) {
    logger.error("FAVORITE_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not update favorite.",
      errorCode: "FAVORITE_UNEXPECTED",
    });
  }
}
