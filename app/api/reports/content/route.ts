import { apiError, apiOk } from "@/lib/api-response";
import { trackServerEvent } from "@/lib/analytics";
import { isValidContentReportReason } from "@/lib/content-reports";
import { getFeatureContextFromPath } from "@/lib/feature-context";
import { logger } from "@/lib/logger";
import { resolvePlanId } from "@/lib/monetization";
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
      return apiError({
        status: 401,
        error: "Authentication required.",
        errorCode: "AUTH_REQUIRED",
      });
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const customCharacterId =
      raw && typeof raw.customCharacterId === "string" ? clean(raw.customCharacterId) : "";
    const pagePath = raw && typeof raw.pagePath === "string" ? clean(raw.pagePath) : "/";
    const reason = raw && typeof raw.reason === "string" ? clean(raw.reason) : "";
    const message = raw && typeof raw.message === "string" ? clean(raw.message) : "";

    if (!customCharacterId || !reason || !isValidContentReportReason(reason)) {
      return apiError({
        status: 400,
        error: "A valid character and reason are required.",
        errorCode: "CONTENT_REPORT_INVALID",
      });
    }

    const { data: characterRow, error: characterError } = await supabase
      .from("custom_characters")
      .select("id")
      .eq("id", customCharacterId)
      .maybeSingle();

    if (characterError) {
      return apiError({
        status: 500,
        error: characterError.message,
        errorCode: "CONTENT_REPORT_CHARACTER_LOOKUP_FAILED",
      });
    }

    if (!characterRow) {
      return apiError({
        status: 404,
        error: "Character not found.",
        errorCode: "CONTENT_REPORT_CHARACTER_NOT_FOUND",
      });
    }

    const { error } = await supabase.from("content_reports").insert({
      user_id: user.id,
      custom_character_id: customCharacterId,
      reason,
      message: message || null,
      page_path: pagePath || "/",
    });

    if (error) {
      return apiError({
        status: 500,
        error: error.message,
        errorCode: "CONTENT_REPORT_SAVE_FAILED",
      });
    }

    await trackServerEvent({
      eventName: "report_submitted",
      userId: user.id,
      pagePath,
      planId: resolvePlanId(user),
      metadata: {
        customCharacterId,
        reason,
        featureContext: getFeatureContextFromPath(pagePath),
      },
    });

    return apiOk();
  } catch (error) {
    logger.error("CONTENT_REPORT_ROUTE_ERROR", { error });
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not submit report.",
      errorCode: "CONTENT_REPORT_UNEXPECTED",
    });
  }
}
