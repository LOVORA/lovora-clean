import { apiError, apiOk } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

function clean(value?: string | null) {
  return value?.trim() ?? "";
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

    const collectionId = clean(typeof raw.collectionId === "string" ? raw.collectionId : "");
    const source =
      raw.source === "professional" || raw.source === "community" || raw.source === "custom"
        ? raw.source
        : null;
    const builtInCharacterSlug = clean(
      typeof raw.builtInCharacterSlug === "string" ? raw.builtInCharacterSlug : "",
    );
    const customCharacterId = clean(
      typeof raw.customCharacterId === "string" ? raw.customCharacterId : "",
    );

    if (!collectionId || !source) {
      return apiError({ status: 400, error: "Collection and source required.", errorCode: "COLLECTION_ITEM_TARGET_REQUIRED" });
    }

    const insertPayload =
      source === "professional"
        ? {
            collection_id: collectionId,
            user_id: user.id,
            source,
            built_in_character_slug: builtInCharacterSlug || null,
            custom_character_id: null,
          }
        : {
            collection_id: collectionId,
            user_id: user.id,
            source,
            built_in_character_slug: null,
            custom_character_id: customCharacterId || null,
          };

    const { error } = await supabase.from("user_collection_items").insert(insertPayload);

    if (error) {
      return apiError({ status: 500, error: error.message, errorCode: "COLLECTION_ITEM_ADD_FAILED" });
    }

    return apiOk();
  } catch (error) {
    logger.error("COLLECTION_ITEMS_POST_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "COLLECTION_ITEM_ADD_UNEXPECTED",
    });
  }
}

export async function DELETE(request: Request) {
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

    const collectionId = clean(typeof raw.collectionId === "string" ? raw.collectionId : "");
    const source =
      raw.source === "professional" || raw.source === "community" || raw.source === "custom"
        ? raw.source
        : null;
    const builtInCharacterSlug = clean(
      typeof raw.builtInCharacterSlug === "string" ? raw.builtInCharacterSlug : "",
    );
    const customCharacterId = clean(
      typeof raw.customCharacterId === "string" ? raw.customCharacterId : "",
    );

    if (!collectionId || !source) {
      return apiError({ status: 400, error: "Collection and source required.", errorCode: "COLLECTION_ITEM_TARGET_REQUIRED" });
    }

    const deleteBuilder =
      source === "professional"
        ? supabase
            .from("user_collection_items")
            .delete()
            .eq("collection_id", collectionId)
            .eq("user_id", user.id)
            .eq("source", source)
            .eq("built_in_character_slug", builtInCharacterSlug)
        : supabase
            .from("user_collection_items")
            .delete()
            .eq("collection_id", collectionId)
            .eq("user_id", user.id)
            .eq("source", source)
            .eq("custom_character_id", customCharacterId);

    const { error } = await deleteBuilder;

    if (error) {
      return apiError({ status: 500, error: error.message, errorCode: "COLLECTION_ITEM_REMOVE_FAILED" });
    }

    return apiOk();
  } catch (error) {
    logger.error("COLLECTION_ITEMS_DELETE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "COLLECTION_ITEM_REMOVE_UNEXPECTED",
    });
  }
}
