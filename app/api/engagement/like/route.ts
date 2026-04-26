import { apiError, apiOk } from "@/lib/api-response";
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
    const customCharacterId =
      raw && typeof raw.customCharacterId === "string" ? clean(raw.customCharacterId) : "";

    if (!customCharacterId) {
      return apiError({ status: 400, error: "Character id is required.", errorCode: "LIKE_TARGET_REQUIRED" });
    }

    const { data: existing, error: existingError } = await supabase
      .from("character_likes")
      .select("id")
      .eq("user_id", user.id)
      .eq("custom_character_id", customCharacterId)
      .maybeSingle();

    if (existingError) {
      return apiError({ status: 500, error: existingError.message, errorCode: "LIKE_LOOKUP_FAILED" });
    }

    let liked = false;
    if (existing?.id) {
      const { error } = await supabase
        .from("character_likes")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", user.id);
      if (error) {
        return apiError({ status: 500, error: error.message, errorCode: "LIKE_DELETE_FAILED" });
      }
      liked = false;
    } else {
      const { error } = await supabase.from("character_likes").insert({
        user_id: user.id,
        custom_character_id: customCharacterId,
      });
      if (error) {
        return apiError({ status: 500, error: error.message, errorCode: "LIKE_INSERT_FAILED" });
      }
      liked = true;
    }

    const admin = createAdminClient();
    const { count, error: countError } = await admin
      .from("character_likes")
      .select("*", { count: "exact", head: true })
      .eq("custom_character_id", customCharacterId);
    if (countError) {
      return apiError({ status: 500, error: countError.message, errorCode: "LIKE_COUNT_FAILED" });
    }

    return apiOk({ liked, likeCount: count ?? 0 });
  } catch (error) {
    logger.error("LIKE_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not update like.",
      errorCode: "LIKE_UNEXPECTED",
    });
  }
}
