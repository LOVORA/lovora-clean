import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { addDaysUtc, hashSubscriptionCode, normalizeSubscriptionCode } from "@/lib/subscription-utils";

type SubscriptionCodeRow = {
  id: string;
  plan_id: string;
  duration_days: number;
  status: string;
};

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
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 },
      );
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw) {
      return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
    }

    const code = clean(typeof raw.code === "string" ? raw.code : "");
    if (!code) {
      return NextResponse.json({ ok: false, error: "Code is required." }, { status: 400 });
    }

    const normalized = normalizeSubscriptionCode(code);
    const codeHash = hashSubscriptionCode(normalized);

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("subscription_codes")
      .select("id, plan_id, duration_days, status")
      .eq("code_hash", codeHash)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    const codeRow = data as SubscriptionCodeRow | null;
    if (!codeRow || codeRow.status !== "unused") {
      return NextResponse.json({ ok: false, error: "Invalid or used code." }, { status: 404 });
    }

    if (codeRow.plan_id !== "plus" && codeRow.plan_id !== "pro") {
      return NextResponse.json({ ok: false, error: "Invalid plan." }, { status: 400 });
    }

    const now = new Date();
    const expiresAt = addDaysUtc(now, codeRow.duration_days ?? 30);

    const { data: updated, error: updateError } = await admin
      .from("subscription_codes")
      .update({
        status: "redeemed",
        redeemed_by: user.id,
        redeemed_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("id", codeRow.id)
      .eq("status", "unused")
      .select("id")
      .maybeSingle();

    if (updateError) {
      return NextResponse.json(
        { ok: false, error: updateError.message },
        { status: 500 },
      );
    }

    if (!updated) {
      return NextResponse.json({ ok: false, error: "Code already used." }, { status: 409 });
    }

    const { error: metadataError } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: {
        subscription_plan: codeRow.plan_id,
        subscription_expires_at: expiresAt.toISOString(),
        subscription_source: "subscribestar",
        subscription_status: "active",
      },
    });

    if (metadataError) {
      return NextResponse.json(
        { ok: false, error: metadataError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      plan: codeRow.plan_id,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Could not redeem code.",
      },
      { status: 500 },
    );
  }
}
