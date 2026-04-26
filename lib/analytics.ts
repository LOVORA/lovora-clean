import type { Json } from "@/types/supabase";
import { logger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase-admin";

type TrackServerEventArgs = {
  eventName: string;
  userId?: string | null;
  pagePath?: string | null;
  planId?: string | null;
  metadata?: Record<string, Json>;
};

export async function trackServerEvent(args: TrackServerEventArgs) {
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("analytics_events").insert({
      user_id: args.userId ?? null,
      event_name: args.eventName,
      page_path: args.pagePath?.trim() || "/",
      plan_id: args.planId?.trim() || null,
      metadata: (args.metadata ?? {}) as Json,
    });

    if (error) {
      logger.warn("ANALYTICS_EVENT_INSERT_FAILED", {
        eventName: args.eventName,
        error: error.message,
      });
    }
  } catch (error) {
    logger.warn("ANALYTICS_EVENT_UNAVAILABLE", {
      eventName: args.eventName,
      error,
    });
  }
}
