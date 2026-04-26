import { apiError, apiOk } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

function clean(value?: string | null) {
  return value?.trim() ?? "";
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return apiError({ status: 401, error: "Authentication required.", errorCode: "AUTH_REQUIRED" });
    }

    const { data, error } = await supabase
      .from("user_collections")
      .select("id, name, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return apiError({ status: 500, error: error.message, errorCode: "COLLECTIONS_LOAD_FAILED" });
    }

    return apiOk({ collections: data ?? [] });
  } catch (error) {
    logger.error("COLLECTIONS_ROUTE_GET_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "COLLECTIONS_GET_UNEXPECTED",
    });
  }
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

    const name = clean(typeof raw.name === "string" ? raw.name : "");
    if (!name) {
      return apiError({ status: 400, error: "Name is required.", errorCode: "COLLECTION_NAME_REQUIRED" });
    }

    const { data, error } = await supabase
      .from("user_collections")
      .insert({ user_id: user.id, name })
      .select("id, name, created_at")
      .single();

    if (error || !data) {
      return apiError({
        status: 500,
        error: error?.message || "Could not create collection.",
        errorCode: "COLLECTION_CREATE_FAILED",
      });
    }

    return apiOk({ collection: data });
  } catch (error) {
    logger.error("COLLECTIONS_ROUTE_POST_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "COLLECTION_CREATE_UNEXPECTED",
    });
  }
}
