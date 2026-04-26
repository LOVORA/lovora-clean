import { apiError, apiOk } from "@/lib/api-response";
import { trackServerEvent } from "@/lib/analytics";
import { getFeatureContextFromPath } from "@/lib/feature-context";
import { logger } from "@/lib/logger";
import { resolvePlanId } from "@/lib/monetization";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { ensureMonthlyTokenBalance } from "@/lib/token-balance";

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
      return apiError({
        status: 401,
        error: "Authentication required.",
        errorCode: "AUTH_REQUIRED",
      });
    }

    const form = await request.formData();
    const message = clean(form.get("message")?.toString() ?? "");
    const pagePath = clean(form.get("pagePath")?.toString() ?? "/");
    const file = form.get("screenshot");

    if (!message) {
      return apiError({
        status: 400,
        error: "Message is required.",
        errorCode: "FEEDBACK_MESSAGE_REQUIRED",
      });
    }

    let screenshotUrl: string | null = null;
    const planId = resolvePlanId(user);
    const featureContext = getFeatureContextFromPath(pagePath);
    const userAgent = clean(request.headers.get("user-agent"));
    let tokenBalance: number | null = null;

    try {
      const balance = await ensureMonthlyTokenBalance({
        client: supabase as never,
        userId: user.id,
        planId,
      });
      tokenBalance = balance.balance;
    } catch (error) {
      logger.warn("FEEDBACK_TOKEN_BALANCE_FALLBACK", { error });
    }

    if (file && typeof file === "object" && "arrayBuffer" in file) {
      const filename =
        typeof file.name === "string" && file.name.trim()
          ? file.name.trim()
          : "screenshot.png";
      const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${user.id}/${Date.now()}-${safeName}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      const admin = createAdminClient();
      const upload = await admin.storage
        .from("feedback-screenshots")
        .upload(path, buffer, {
          contentType: (file as File).type || "image/png",
          upsert: false,
        });

      if (upload.error) {
        return apiError({
          status: 500,
          error: upload.error.message,
          errorCode: "FEEDBACK_SCREENSHOT_UPLOAD_FAILED",
        });
      }

      const publicUrl = admin.storage.from("feedback-screenshots").getPublicUrl(path);
      screenshotUrl = publicUrl.data.publicUrl ?? null;
    }

    const { error } = await supabase.from("feedback_reports").insert({
      user_id: user.id,
      page_path: pagePath || "/",
      message,
      screenshot_url: screenshotUrl,
      current_plan: planId,
      feature_context: featureContext,
      user_agent: userAgent || null,
      token_balance: tokenBalance,
      report_kind: "feedback",
      subject: null,
      reporter_email: null,
    });

    if (error) {
      return apiError({
        status: 500,
        error: error.message,
        errorCode: "FEEDBACK_SAVE_FAILED",
      });
    }

    await trackServerEvent({
      eventName: "feedback_sent",
      userId: user.id,
      pagePath,
      planId,
      metadata: {
        featureContext,
        hasScreenshot: Boolean(screenshotUrl),
      },
    });

    return apiOk();
  } catch (error) {
    logger.error("FEEDBACK_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed to submit feedback.",
      errorCode: "FEEDBACK_UNEXPECTED",
    });
  }
}
