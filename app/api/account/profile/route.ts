import { apiError, apiOk } from "@/lib/api-response";
import { resolvePlanId } from "@/lib/monetization";
import { countMonthlyUserMessages } from "@/lib/monetization-usage";
import { getPlanTokenAllowance } from "@/lib/token-balance";
import { createClient } from "@/lib/supabase/server";

function clean(value?: string | null): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return "";

  const lowered = trimmed.toLowerCase();
  if (lowered === "undefined" || lowered === "null") return "";

  return trimmed;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function withFallback<T>(
  operation: PromiseLike<T>,
  fallback: T,
  timeoutMs = 6000,
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const timeoutPromise = new Promise<T>((resolve) => {
    timeoutId = setTimeout(() => resolve(fallback), timeoutMs);
  });

  try {
    return await Promise.race([Promise.resolve(operation).catch(() => fallback), timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

async function ensureProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> | null },
) {
  const payload = {
    id: user.id,
    email: user.email ?? null,
    display_name:
      typeof user.user_metadata?.display_name === "string"
        ? user.user_metadata.display_name
        : null,
    avatar_url: null,
  };

  const { error: upsertError } = await supabase.from("profiles").upsert(payload);
  if (upsertError) {
    throw new Error(upsertError.message);
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (error || !data) {
    throw new Error(error?.message || "Could not load profile.");
  }

  return data;
}

export async function GET() {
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

    const profile = await ensureProfile(supabase, user as never);

    const [characterRowsResult, characterCountResult, conversationCountResult] =
      await Promise.all([
        withFallback(
          supabase
            .from("custom_characters")
            .select("id, payload")
            .eq("user_id", user.id)
            .then(({ data, error }) => {
              if (error) throw new Error(error.message);
              return (data ?? []) as Array<{ id: string; payload: unknown }>;
            }),
          [] as Array<{ id: string; payload: unknown }>,
        ),
        withFallback(
          supabase
            .from("custom_characters")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id)
            .then(({ count, error }) => {
              if (error) throw new Error(error.message);
              return count ?? 0;
            }),
          0,
        ),
        withFallback(
          supabase
            .from("custom_conversations")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id)
            .then(({ count, error }) => {
              if (error) throw new Error(error.message);
              return count ?? 0;
            }),
          0,
        ),
      ]);

    const publicCharacterCount = characterRowsResult.filter((row) => {
      return isPlainObject(row.payload) && row.payload.visibility === "public";
    }).length;

    const characterIds = characterRowsResult
      .map((row) => (typeof row.id === "string" ? row.id : ""))
      .filter(Boolean);

    const messagesThisMonth = await withFallback(
      countMonthlyUserMessages({
        client: supabase as never,
        userId: user.id,
      }),
      0,
    );

    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);

    const tokenBalanceRow = await withFallback(
      supabase
        .from("user_token_balances")
        .select("balance")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (error) throw new Error(error.message);
          return data;
        }),
      null as { balance: number | null } | null,
    );

    const tokenLedgerRows = await withFallback(
      supabase
        .from("token_ledger")
        .select("delta, reason, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10)
        .then(({ data, error }) => {
          if (error) throw new Error(error.message);
          return data ?? [];
        }),
      [] as Array<{ delta: number; reason: string; created_at: string }>,
    );

    const tokenSpentThisMonth = await withFallback(
      supabase
        .from("token_ledger")
        .select("delta")
        .eq("user_id", user.id)
        .lt("delta", 0)
        .gte("created_at", monthStart.toISOString())
        .then(({ data, error }) => {
          if (error) throw new Error(error.message);
          return data ?? [];
        })
        .then((rows) => rows.reduce((total, row) => total + Math.abs(row.delta ?? 0), 0)),
      0,
    );

    const rerollsThisMonth =
      characterIds.length === 0
        ? 0
        : await withFallback(
            supabase
              .from("character_image_jobs")
              .select("*", { count: "exact", head: true })
              .in("character_id", characterIds)
              .eq("kind", "variation")
              .gte("created_at", monthStart.toISOString())
              .then(({ count, error }) => {
                if (error) throw new Error(error.message);
                return count ?? 0;
              }),
            0,
          );

    return apiOk({
      profileSummary: {
        user: {
          id: user.id,
          aud: user.aud,
          app_metadata:
            user.app_metadata && typeof user.app_metadata === "object" ? user.app_metadata : {},
          created_at: user.created_at,
          email: user.email ?? null,
          user_metadata:
            user.user_metadata && typeof user.user_metadata === "object"
              ? user.user_metadata
              : {},
        },
        profile,
        characterCount: characterCountResult,
        conversationCount: conversationCountResult,
        publicCharacterCount,
        rerollsThisMonth,
        messagesThisMonth,
        tokenBalance: typeof tokenBalanceRow?.balance === "number" ? tokenBalanceRow.balance : 0,
        tokenAllowance: getPlanTokenAllowance(resolvePlanId(user)),
        tokenLedgerRows,
        tokenSpentThisMonth,
        nextTokenResetAt: new Date(
          Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 1),
        ).toISOString(),
      },
    });
  } catch (error) {
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not load profile.",
      errorCode: "ACCOUNT_PROFILE_GET_FAILED",
    });
  }
}

export async function PATCH(request: Request) {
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
    if (!raw) {
      return apiError({
        status: 400,
        error: "Invalid request body.",
        errorCode: "ACCOUNT_PROFILE_INVALID_BODY",
      });
    }

    const displayName =
      typeof raw.displayName === "string" ? clean(raw.displayName) : undefined;
    const password = typeof raw.password === "string" ? raw.password : undefined;

    if (!displayName && !password) {
      return apiError({
        status: 400,
        error: "Nothing to update.",
        errorCode: "ACCOUNT_PROFILE_EMPTY_PATCH",
      });
    }

    if (password && password.trim().length < 8) {
      return apiError({
        status: 400,
        error: "Password must be at least 8 characters.",
        errorCode: "ACCOUNT_PROFILE_PASSWORD_TOO_SHORT",
      });
    }

    if (typeof displayName === "string") {
      const { error: authError } = await supabase.auth.updateUser({
        data: { display_name: displayName },
      });

      if (authError) {
        return apiError({
          status: 500,
          error: authError.message,
          errorCode: "ACCOUNT_PROFILE_DISPLAY_NAME_UPDATE_FAILED",
        });
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ display_name: displayName })
        .eq("id", user.id);

      if (profileError) {
        return apiError({
          status: 500,
          error: profileError.message,
          errorCode: "ACCOUNT_PROFILE_ROW_UPDATE_FAILED",
        });
      }
    }

    if (password) {
      const { error: passwordError } = await supabase.auth.updateUser({
        password,
      });

      if (passwordError) {
        return apiError({
          status: 500,
          error: passwordError.message,
          errorCode: "ACCOUNT_PROFILE_PASSWORD_UPDATE_FAILED",
        });
      }
    }

    const profile = await ensureProfile(supabase, user as never);
    return apiOk({ profile });
  } catch (error) {
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not update profile.",
      errorCode: "ACCOUNT_PROFILE_PATCH_FAILED",
    });
  }
}
