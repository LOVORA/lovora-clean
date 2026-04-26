import { apiError, apiOk } from "@/lib/api-response";
import { getAdminRouteAccess } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  try {
    const access = await getAdminRouteAccess();
    if (!access) {
      return apiError({ status: 403, error: "Admin access required.", errorCode: "ADMIN_REQUIRED" });
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw) {
      return apiError({ status: 400, error: "Invalid request body.", errorCode: "INVALID_REQUEST_BODY" });
    }

    const id = typeof raw.id === "string" ? raw.id.trim() : "";
    const status = raw.status === "resolved" ? "resolved" : "new";

    if (!id) {
      return apiError({ status: 400, error: "Feedback id required.", errorCode: "FEEDBACK_ID_REQUIRED" });
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("feedback_reports")
      .update({ status })
      .eq("id", id);

    if (error) {
      return apiError({ status: 500, error: error.message, errorCode: "FEEDBACK_UPDATE_FAILED" });
    }

    return apiOk();
  } catch (error) {
    logger.error("ADMIN_FEEDBACK_ROUTE_ERROR", { error });
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed to update.",
      errorCode: "ADMIN_FEEDBACK_UNEXPECTED",
    });
  }
}
