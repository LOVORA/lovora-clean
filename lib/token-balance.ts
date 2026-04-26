import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { getUtcMonthStart } from "@/lib/monetization-usage";
import type { PlanId } from "@/lib/monetization";
import {
  CREATE_CHARACTER_TOKEN_COST,
  CREATE_PREVIEW_REROLL_TOKEN_COST,
  IMAGE_STUDIO_GENERATE_TOKEN_COST,
  IMAGE_STUDIO_REROLL_TOKEN_COST,
  getImageTokenCost,
  hasEnoughTokens,
  getTokenReasonLabel,
} from "@/lib/token-costs";

type TokenBalanceRow = Database["public"]["Tables"]["user_token_balances"]["Row"];

type TokenClient = SupabaseClient<Database>;
type TokenDeltaRpcRow = { balance?: number | null };
type RpcCapableTokenClient = {
  rpc: (
    fn: string,
    payload: Record<string, unknown>,
  ) => Promise<{
    data: TokenDeltaRpcRow[] | null;
    error: { message: string } | null;
  }>;
};

async function applyTokenDelta(args: {
  client: TokenClient;
  userId: string;
  delta: number;
  reason: string;
  metadata: Record<string, unknown>;
}) {
  const rpc = args.client.rpc.bind(args.client) as unknown as RpcCapableTokenClient["rpc"];
  const response = await rpc("apply_token_delta", {
    p_user_id: args.userId,
    p_delta: args.delta,
    p_reason: args.reason,
    p_metadata: args.metadata,
  });

  if (response.error) {
    throw new Error(response.error.message);
  }

  return Array.isArray(response.data) ? response.data : [];
}

export function getPlanTokenAllowance(planId: PlanId) {
  switch (planId) {
    case "plus":
      return 200;
    case "pro":
      return 500;
    default:
      return 0;
  }
}

function getNextUtcMonthStart(monthStart: Date) {
  return new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 1));
}

async function ensureTokenBalanceRow(client: TokenClient, userId: string) {
  const { data, error } = await client
    .from("user_token_balances")
    .select("user_id, balance, last_reset_at, updated_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (data) {
    return data as TokenBalanceRow;
  }

  const insert = await client
    .from("user_token_balances")
    .insert({ user_id: userId, balance: 0, last_reset_at: null })
    .select("user_id, balance, last_reset_at, updated_at")
    .single();

  if (insert.error) {
    throw new Error(insert.error.message);
  }

  return insert.data as TokenBalanceRow;
}

export async function ensureMonthlyTokenBalance(args: {
  client: TokenClient;
  userId: string;
  planId: PlanId;
}) {
  const allowance = getPlanTokenAllowance(args.planId);
  const monthStart = getUtcMonthStart();
  const nextResetAt = getNextUtcMonthStart(monthStart);

  let row = await ensureTokenBalanceRow(args.client, args.userId);
  const lastResetAt = row.last_reset_at ? new Date(row.last_reset_at) : null;
  const needsReset = !lastResetAt || lastResetAt < monthStart;

  if (needsReset) {
    const delta = allowance - row.balance;

    if (delta !== 0) {
      await applyTokenDelta({
        client: args.client,
        userId: args.userId,
        delta,
        reason: "monthly_reset",
        metadata: {
          planId: args.planId,
          monthStart: monthStart.toISOString(),
        },
      });
    }

    const { error } = await args.client
      .from("user_token_balances")
      .update({ last_reset_at: monthStart.toISOString() })
      .eq("user_id", args.userId);

    if (error) {
      throw new Error(error.message);
    }

    row = {
      ...row,
      balance: allowance,
      last_reset_at: monthStart.toISOString(),
    };
  }

  return {
    balance: row.balance,
    tokensThisMonth: allowance,
    nextResetAt: nextResetAt.toISOString(),
  };
}

export async function consumeToken(args: {
  client: TokenClient;
  userId: string;
  amount: number;
  reason: string;
  metadata?: Record<string, unknown>;
}) {
  const delta = -Math.abs(args.amount);
  const rows = await applyTokenDelta({
    client: args.client,
    userId: args.userId,
    delta,
    reason: args.reason,
    metadata: args.metadata ?? {},
  });
  const firstRow = rows[0];
  const balance = typeof firstRow?.balance === "number" ? firstRow.balance : null;

  return { balance };
}

export {
  CREATE_CHARACTER_TOKEN_COST,
  CREATE_PREVIEW_REROLL_TOKEN_COST,
  IMAGE_STUDIO_GENERATE_TOKEN_COST,
  IMAGE_STUDIO_REROLL_TOKEN_COST,
  getImageTokenCost,
  hasEnoughTokens,
  getTokenReasonLabel,
};
