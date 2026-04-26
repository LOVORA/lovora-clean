import { apiError, apiOk } from "@/lib/api-response";
import { trackServerEvent } from "@/lib/analytics";
import { getFeatureContextFromPath } from "@/lib/feature-context";
import { logger } from "@/lib/logger";
import { resolvePlanId, type PlanId } from "@/lib/monetization";
import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase/server";
import { ensureMonthlyTokenBalance } from "@/lib/token-balance";

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

const ALLOWED_TOPICS = new Set([
  "account",
  "billing_access",
  "token_issue",
  "content_report_follow_up",
  "technical_issue",
  "other",
]);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw) {
      return apiError({
        status: 400,
        error: "Invalid request body.",
        errorCode: "INVALID_REQUEST_BODY",
      });
    }

    const topic = clean(raw.topic);
    const subject = clean(raw.subject);
    const email = clean(raw.email);
    const message = clean(raw.message);
    const pagePath = clean(raw.pagePath) || "/contact";

    if (!ALLOWED_TOPICS.has(topic)) {
      return apiError({
        status: 400,
        error: "Support topic is required.",
        errorCode: "SUPPORT_TOPIC_REQUIRED",
      });
    }

    if (message.length < 10) {
      return apiError({
        status: 400,
        error: "Please include a little more detail so we can review it properly.",
        errorCode: "SUPPORT_MESSAGE_TOO_SHORT",
      });
    }

    let planId: PlanId | null = null;
    let tokenBalance: number | null = null;

    if (user) {
      planId = resolvePlanId(user);
      try {
        const balance = await ensureMonthlyTokenBalance({
          client: supabase as never,
          userId: user.id,
          planId,
        });
        tokenBalance = balance.balance;
      } catch (error) {
        logger.warn("CONTACT_TOKEN_BALANCE_FALLBACK", { error });
      }
    }

    const admin = createAdminClient();
    const insertPayload = {
      user_id: user?.id ?? null,
      page_path: pagePath,
      message,
      screenshot_url: null,
      current_plan: planId,
      feature_context: getFeatureContextFromPath(pagePath),
      user_agent: clean(request.headers.get("user-agent")) || null,
      token_balance: tokenBalance,
      report_kind: "support",
      subject: subject || topic.replace(/_/g, " "),
      reporter_email: email || null,
    };

    const { error } = await admin
      .from("feedback_reports")
      .insert((insertPayload as unknown) as never);

    if (error) {
      return apiError({
        status: 500,
        error: error.message,
        errorCode: "SUPPORT_SAVE_FAILED",
      });
    }

    await trackServerEvent({
      eventName: "support_request_sent",
      userId: user?.id ?? null,
      pagePath,
      planId,
      metadata: {
        topic,
        hasReplyEmail: Boolean(email),
      },
    });

    return apiOk();
  } catch (error) {
    logger.error("CONTACT_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed to submit support request.",
      errorCode: "SUPPORT_UNEXPECTED",
    });
  }
}
