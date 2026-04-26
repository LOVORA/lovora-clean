import { NextResponse } from "next/server";
import { getAdminRouteAccess } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";
import { getUtcMonthStart } from "@/lib/monetization-usage";

function clean(value?: string | null) {
  return value?.trim() ?? "";
}

function parseDateInput(value?: string | null) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed);
}

export async function POST(request: Request) {
  try {
    const access = await getAdminRouteAccess();
    if (!access) {
      return NextResponse.json(
        { ok: false, error: "Admin access required." },
        { status: 403 },
      );
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw) {
      return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
    }

    const userId = clean(typeof raw.userId === "string" ? raw.userId : "");
    if (!userId) {
      return NextResponse.json({ ok: false, error: "User id required." }, { status: 400 });
    }

    const subscriptionPlan = clean(
      typeof raw.subscriptionPlan === "string" ? raw.subscriptionPlan : "",
    ).toLowerCase();
    const subscriptionStatus = clean(
      typeof raw.subscriptionStatus === "string" ? raw.subscriptionStatus : "",
    ).toLowerCase();
    const subscriptionExpiresAt = parseDateInput(
      typeof raw.subscriptionExpiresAt === "string" ? raw.subscriptionExpiresAt : null,
    );

    if (!["free", "plus", "pro"].includes(subscriptionPlan)) {
      return NextResponse.json({ ok: false, error: "Invalid plan." }, { status: 400 });
    }

    if (!["active", "canceled", "expired"].includes(subscriptionStatus)) {
      return NextResponse.json({ ok: false, error: "Invalid status." }, { status: 400 });
    }

    const tokenBalance =
      typeof raw.tokenBalance === "number" && Number.isFinite(raw.tokenBalance)
        ? Math.max(0, Math.floor(raw.tokenBalance))
        : null;

    const admin = createAdminClient();

    const { error: metadataError } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        subscription_plan: subscriptionPlan,
        subscription_status: subscriptionStatus,
        subscription_expires_at: subscriptionExpiresAt?.toISOString() ?? null,
      },
    });

    if (metadataError) {
      return NextResponse.json({ ok: false, error: metadataError.message }, { status: 500 });
    }

    if (tokenBalance !== null) {
      const { data: balanceRow, error: balanceError } = await admin
        .from("user_token_balances")
        .select("balance")
        .eq("user_id", userId)
        .maybeSingle();

      if (balanceError) {
        return NextResponse.json({ ok: false, error: balanceError.message }, { status: 500 });
      }

      const currentBalance =
        typeof balanceRow?.balance === "number" ? balanceRow.balance : 0;
      const delta = tokenBalance - currentBalance;

      if (delta !== 0) {
        const { error: updateError } = await admin
          .from("user_token_balances")
          .upsert({
            user_id: userId,
            balance: tokenBalance,
            last_reset_at: getUtcMonthStart().toISOString(),
          });

        if (updateError) {
          return NextResponse.json({ ok: false, error: updateError.message }, { status: 500 });
        }

        const { error: ledgerError } = await admin.from("token_ledger").insert({
          user_id: userId,
          delta,
          reason: "admin_adjustment",
          metadata: {
            source: "admin_panel",
            targetBalance: tokenBalance,
          },
        });

        if (ledgerError) {
          return NextResponse.json({ ok: false, error: ledgerError.message }, { status: 500 });
        }
      } else {
        await admin
          .from("user_token_balances")
          .upsert({ user_id: userId, balance: currentBalance });
      }

      const monthStart = getUtcMonthStart().toISOString();
      await admin
        .from("user_token_balances")
        .update({ last_reset_at: monthStart })
        .eq("user_id", userId);
    }

    return NextResponse.json({
      ok: true,
      entitlements: {
        subscriptionPlan,
        subscriptionStatus,
        subscriptionExpiresAt: subscriptionExpiresAt?.toISOString() ?? null,
        tokenBalance,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Could not update user.",
      },
      { status: 500 },
    );
  }
}
