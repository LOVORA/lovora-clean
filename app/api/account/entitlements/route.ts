import { apiError, apiOk } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { resolvePlanId } from "@/lib/monetization";
import { ensureMonthlyTokenBalance } from "@/lib/token-balance";
import {
  CREATE_CHARACTER_TOKEN_COST,
  CREATE_PREVIEW_REROLL_TOKEN_COST,
  IMAGE_STUDIO_GENERATE_TOKEN_COST,
  IMAGE_STUDIO_REROLL_TOKEN_COST,
} from "@/lib/token-costs";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      return apiError({
        status: 500,
        error: "Could not verify your account session.",
        errorCode: "ENTITLEMENTS_USER_LOOKUP_FAILED",
        details: { user: null },
      });
    }

    if (!user) {
      return apiOk({ user: null });
    }

    const planId = resolvePlanId(user);
    let tokenBalance = null as null | {
      balance: number;
      tokensThisMonth: number;
      nextResetAt: string;
    };

    try {
      tokenBalance = await ensureMonthlyTokenBalance({
        client: supabase as never,
        userId: user.id,
        planId,
      });
    } catch (error) {
      logger.warn("ENTITLEMENTS_TOKEN_FALLBACK", error);
    }

    return apiOk({
      user: {
        id: user.id,
        email: user.email,
      },
      currentPlan: planId,
      tokenBalance: tokenBalance?.balance ?? 0,
      tokensThisMonth: tokenBalance?.tokensThisMonth ?? 0,
      nextResetAt: tokenBalance?.nextResetAt ?? null,
      createCharacterCost: CREATE_CHARACTER_TOKEN_COST,
      createPreviewRerollCost: CREATE_PREVIEW_REROLL_TOKEN_COST,
      studioGenerateCost: IMAGE_STUDIO_GENERATE_TOKEN_COST,
      studioRerollCost: IMAGE_STUDIO_REROLL_TOKEN_COST,
    });
  } catch (error) {
    logger.error("ENTITLEMENTS_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed.",
      errorCode: "ENTITLEMENTS_UNEXPECTED",
      details: { user: null },
    });
  }
}
