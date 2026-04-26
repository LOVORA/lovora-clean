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
    const creatorUserId =
      raw && typeof raw.creatorUserId === "string" ? clean(raw.creatorUserId) : "";

    if (!creatorUserId) {
      return apiError({ status: 400, error: "Creator id is required.", errorCode: "FOLLOW_TARGET_REQUIRED" });
    }

    if (creatorUserId === user.id) {
      return apiError({ status: 400, error: "You cannot follow yourself.", errorCode: "FOLLOW_SELF_NOT_ALLOWED" });
    }

    const { data: existing, error: existingError } = await supabase
      .from("creator_follows")
      .select("id")
      .eq("user_id", user.id)
      .eq("creator_user_id", creatorUserId)
      .maybeSingle();

    if (existingError) {
      return apiError({ status: 500, error: existingError.message, errorCode: "FOLLOW_LOOKUP_FAILED" });
    }

    let following = false;
    if (existing?.id) {
      const { error } = await supabase
        .from("creator_follows")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", user.id);
      if (error) {
        return apiError({ status: 500, error: error.message, errorCode: "FOLLOW_DELETE_FAILED" });
      }
      following = false;
    } else {
      const { error } = await supabase.from("creator_follows").insert({
        user_id: user.id,
        creator_user_id: creatorUserId,
      });
      if (error) {
        return apiError({ status: 500, error: error.message, errorCode: "FOLLOW_INSERT_FAILED" });
      }
      following = true;
    }

    const admin = createAdminClient();
    const { count, error: countError } = await admin
      .from("creator_follows")
      .select("*", { count: "exact", head: true })
      .eq("creator_user_id", creatorUserId);
    if (countError) {
      return apiError({ status: 500, error: countError.message, errorCode: "FOLLOW_COUNT_FAILED" });
    }

    return apiOk({ following, followerCount: count ?? 0 });
  } catch (error) {
    logger.error("FOLLOW_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not update follow.",
      errorCode: "FOLLOW_UNEXPECTED",
    });
  }
}
