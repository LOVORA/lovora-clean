import type { SupabaseClient } from "@supabase/supabase-js";
import { logger } from "@/lib/logger";
import type { Database } from "@/types/supabase";

type Client = SupabaseClient<Database>;

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: string;
};

export async function applyRateLimit(args: {
  client: Client;
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  let data: unknown = null;
  let error: Error | null = null;
  try {
    const rpc = args.client.rpc.bind(args.client) as unknown as (
      fn: string,
      payload: Record<string, unknown>,
    ) => Promise<{
      data: unknown;
      error: { message: string } | null;
    }>;
    const response = await rpc("apply_rate_limit", {
      p_key: args.key,
      p_limit: args.limit,
      p_window_seconds: args.windowSeconds,
    });
    data = response.data;
    if (response.error) {
      error = new Error(response.error.message);
    }
  } catch (rpcError) {
    error =
      rpcError instanceof Error
        ? rpcError
        : new Error("Rate limit RPC failed.");
  }

  if (error) {
    logger.warn("RATE_LIMIT_FALLBACK", error);
    return {
      allowed: true,
      remaining: args.limit,
      resetAt: new Date().toISOString(),
    };
  }

  const rows = Array.isArray(data) ? data : [];
  const row = rows[0] as { allowed?: boolean; remaining?: number; reset_at?: string } | undefined;
  return {
    allowed: row?.allowed === true,
    remaining: typeof row?.remaining === "number" ? row.remaining : 0,
    resetAt: typeof row?.reset_at === "string" ? row.reset_at : new Date().toISOString(),
  };
}

export function readClientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
