import { revalidatePath } from "next/cache";
import { apiError, apiOk } from "@/lib/api-response";
import {
  getCustomCharacterVisibility,
  mergeCustomCharacterAdminPayload,
  toRecord,
} from "@/lib/character-admin";
import {
  getPublicShareHref,
  getPublicShareIdFromPayload,
  getScenarioSummaryFromPayload,
  getVisibilityFromPayload,
  makePublicShareId,
} from "@/lib/custom-character-studio";
import { createClient } from "@/lib/supabase/server";

function clean(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return apiError({
      status: 401,
      error: "Authentication required.",
      errorCode: "AUTH_REQUIRED",
    });
  }

  const raw = (await request.json().catch(() => null)) as
    | { slug?: string; showInCommunity?: boolean }
    | null;
  const slug = clean(raw?.slug);

  if (!slug || typeof raw?.showInCommunity !== "boolean") {
    return apiError({
      status: 400,
      error: "Character slug and visibility are required.",
      errorCode: "INVALID_REQUEST",
    });
  }

  const { data: character, error: characterError } = await supabase
    .from("custom_characters")
    .select(
      "id, slug, name, headline, description, preview_message, payload, updated_at, user_id",
    )
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (characterError) {
    return apiError({
      status: 500,
      error: characterError.message,
      errorCode: "CHARACTER_LOOKUP_FAILED",
    });
  }

  if (!character) {
    return apiError({
      status: 404,
      error: "Character not found.",
      errorCode: "CHARACTER_NOT_FOUND",
    });
  }

  const payload = toRecord(character.payload);
  const existingVisibility = getCustomCharacterVisibility(payload);
  const nextVisibility = raw.showInCommunity ? "public" : "private";
  const publicShareId = getPublicShareIdFromPayload(payload) ?? makePublicShareId();
  const fallbackTagline =
    clean(payload.publicTagline) ||
    clean(character.headline) ||
    `${character.name} is now live on Lovora.`;
  const fallbackTeaser =
    clean(payload.publicTeaser) ||
    clean(character.preview_message) ||
    clean(character.description) ||
    clean(character.headline) ||
    "Public character ready to open.";
  const nextPayload = mergeCustomCharacterAdminPayload({
    payload: character.payload,
    visibility: nextVisibility,
    publicShareId,
    publicTagline: fallbackTagline,
    publicTeaser: fallbackTeaser,
    surfaceVisibility: {
      showInProfessionalList: false,
      showInCommunityList: raw.showInCommunity,
      chatEnabled: existingVisibility.chatEnabled,
      showInChatsSidebar: existingVisibility.showInChatsSidebar,
      showInPhotoStudio: existingVisibility.showInPhotoStudio,
    },
    adminFeatured: payload.adminFeatured === true,
  });

  const { error: updateError } = await supabase
    .from("custom_characters")
    .update({
      payload: nextPayload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", character.id)
    .eq("user_id", user.id);

  if (updateError) {
    return apiError({
      status: 500,
      error: updateError.message,
      errorCode: "CHARACTER_UPDATE_FAILED",
    });
  }

  revalidatePath("/");
  revalidatePath("/community");
  revalidatePath(`/community/${character.slug}`);
  revalidatePath("/my-characters");
  revalidatePath(`/my-characters/${character.slug}`);
  revalidatePath(`/chat/custom/${character.slug}`);

  const payloadRecord = toRecord(nextPayload);
  const publicDetailHref =
    nextVisibility === "public" ? `/community/${character.slug}` : null;

  return apiOk({
    visibility: getVisibilityFromPayload(payloadRecord),
    publicShareHref: getPublicShareHref(payloadRecord) ?? null,
    publicDetailHref,
    scenarioSummary: getScenarioSummaryFromPayload(payloadRecord) ?? null,
  });
}
