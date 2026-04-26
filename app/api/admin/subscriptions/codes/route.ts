import { NextResponse } from "next/server";
import { getAdminRouteAccess } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";
import { generateSubscriptionCode, hashSubscriptionCode } from "@/lib/subscription-utils";

function clean(value?: string | null) {
  return value?.trim() ?? "";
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

    const planId = clean(typeof raw.planId === "string" ? raw.planId : "");
    if (planId !== "plus" && planId !== "pro") {
      return NextResponse.json({ ok: false, error: "Invalid plan." }, { status: 400 });
    }

    const subscriptionId = clean(
      typeof raw.subscribestarSubscriptionId === "string"
        ? raw.subscribestarSubscriptionId
        : "",
    );
    const customerId = clean(
      typeof raw.subscribestarCustomerId === "string" ? raw.subscribestarCustomerId : "",
    );

    const code = generateSubscriptionCode();
    const codeHash = hashSubscriptionCode(code);

    const admin = createAdminClient();
    const { error } = await admin.from("subscription_codes").insert({
      code_hash: codeHash,
      plan_id: planId,
      duration_days: 30,
      status: "unused",
      subscribestar_subscription_id: subscriptionId || null,
      subscribestar_customer_id: customerId || null,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      code,
      planId,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Could not create code.",
      },
      { status: 500 },
    );
  }
}
