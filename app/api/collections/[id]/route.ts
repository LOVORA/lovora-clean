import { apiError, apiOk } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

function clean(value?: string | null) {
  return value?.trim() ?? "";
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id?: string }> },
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return apiError({ status: 401, error: "Authentication required.", errorCode: "AUTH_REQUIRED" });
    }

    const params = await context.params;
    const id = clean(params.id ?? "");
    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const name = clean(typeof raw?.name === "string" ? raw.name : "");

    if (!id) {
      return apiError({ status: 400, error: "Collection id required.", errorCode: "COLLECTION_ID_REQUIRED" });
    }

    if (!name) {
      return apiError({ status: 400, error: "Name is required.", errorCode: "COLLECTION_NAME_REQUIRED" });
    }

    const { data, error } = await supabase
      .from("user_collections")
      .update({ name })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id, name, created_at")
      .single();

    if (error || !data) {
      return apiError({
        status: 500,
        error: error?.message || "Could not rename collection.",
        errorCode: "COLLECTION_RENAME_FAILED",
      });
    }

    return apiOk({ collection: data });
  } catch (error) {
    logger.error("COLLECTION_PATCH_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "COLLECTION_RENAME_UNEXPECTED",
    });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id?: string }> },
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return apiError({ status: 401, error: "Authentication required.", errorCode: "AUTH_REQUIRED" });
    }

    const params = await context.params;
    const id = clean(params.id ?? "");
    if (!id) {
      return apiError({ status: 400, error: "Collection id required.", errorCode: "COLLECTION_ID_REQUIRED" });
    }

    const { error } = await supabase
      .from("user_collections")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return apiError({ status: 500, error: error.message, errorCode: "COLLECTION_DELETE_FAILED" });
    }

    return apiOk();
  } catch (error) {
    logger.error("COLLECTION_DELETE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "COLLECTION_DELETE_UNEXPECTED",
    });
  }
}
