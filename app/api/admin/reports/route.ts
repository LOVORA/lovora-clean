import { apiError, apiOk } from "@/lib/api-response";
import { getAdminRouteAccess } from "@/lib/admin-auth";
import { applyReportCharacterAction, type ContentReportAdminAction } from "@/lib/content-reports";
import { logger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase-admin";

function clean(value?: string | null) {
  return (value ?? "").trim();
}

export async function POST(request: Request) {
  try {
    const access = await getAdminRouteAccess();
    if (!access) {
      return apiError({
        status: 403,
        error: "Admin access required.",
        errorCode: "ADMIN_REQUIRED",
      });
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const reportId = raw && typeof raw.reportId === "string" ? clean(raw.reportId) : "";
    const action =
      raw && typeof raw.action === "string" ? (clean(raw.action) as ContentReportAdminAction) : "";
    const status =
      raw?.status === "resolved" ? "resolved" : raw?.status === "new" ? "new" : null;

    if (!reportId || !action) {
      return apiError({
        status: 400,
        error: "Report id and action are required.",
        errorCode: "REPORT_ADMIN_FIELDS_REQUIRED",
      });
    }

    const admin = createAdminClient();
    const { data: report, error: reportError } = await admin
      .from("content_reports")
      .select("id, custom_character_id")
      .eq("id", reportId)
      .maybeSingle();

    if (reportError) {
      return apiError({
        status: 500,
        error: reportError.message,
        errorCode: "REPORT_ADMIN_LOOKUP_FAILED",
      });
    }

    if (!report) {
      return apiError({
        status: 404,
        error: "Report not found.",
        errorCode: "REPORT_NOT_FOUND",
      });
    }

    if (action !== "mark_reviewed") {
      await applyReportCharacterAction({
        characterId: report.custom_character_id,
        action,
      });
    }

    const nextStatus = status ?? "resolved";
    const { error: updateError } = await admin
      .from("content_reports")
      .update({
        status: nextStatus,
        reviewed_at: new Date().toISOString(),
        reviewed_by: access.user.id,
      })
      .eq("id", reportId);

    if (updateError) {
      return apiError({
        status: 500,
        error: updateError.message,
        errorCode: "REPORT_ADMIN_UPDATE_FAILED",
      });
    }

    return apiOk({ status: nextStatus });
  } catch (error) {
    logger.error("ADMIN_REPORTS_ROUTE_ERROR", { error });
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not update report.",
      errorCode: "ADMIN_REPORTS_UNEXPECTED",
    });
  }
}
