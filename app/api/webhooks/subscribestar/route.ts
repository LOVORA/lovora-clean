import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createAdminClient } from "@/lib/supabase-admin";
import { addDaysUtc } from "@/lib/subscription-utils";

type SubscriptionCodeRow = {
  id: string;
  redeemed_by: string | null;
  status: string;
  subscribestar_customer_id: string | null;
  subscribestar_subscription_id: string | null;
};

function parseEnvList(value?: string | null) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean),
  );
}

function normalizeSignature(value: string) {
  return value.trim().replace(/^sha256=/i, "");
}

function verifySignature(args: { secret: string; body: string; signature: string }) {
  const digest = createHmac("sha256", args.secret).update(args.body).digest("hex");
  const normalized = normalizeSignature(args.signature);
  if (digest.length !== normalized.length) return false;
  return timingSafeEqual(Buffer.from(digest), Buffer.from(normalized));
}

function parseDateCandidate(value: unknown): Date | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const ms = value > 10_000_000_000 ? value : value * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed);
    }
  }

  return null;
}

function extractEventType(payload: Record<string, unknown>) {
  const candidates = [
    payload.event,
    payload.type,
    payload.event_type,
    (payload.data as Record<string, unknown> | undefined)?.event,
    (payload.data as Record<string, unknown> | undefined)?.type,
    (payload.data as Record<string, unknown> | undefined)?.event_type,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim().toLowerCase();
    }
  }

  return "";
}

function extractSubscription(payload: Record<string, unknown>) {
  const candidates = [
    payload.subscription,
    payload.data,
    (payload.data as Record<string, unknown> | undefined)?.subscription,
  ];

  for (const candidate of candidates) {
    if (candidate && typeof candidate === "object") {
      return candidate as Record<string, unknown>;
    }
  }

  return {} as Record<string, unknown>;
}

function extractString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function resolvePlanId(args: { tierId?: string; tierName?: string }) {
  const plusIds = parseEnvList(process.env.SUBSCRIBESTAR_PLUS_TIER_IDS);
  const proIds = parseEnvList(process.env.SUBSCRIBESTAR_PRO_TIER_IDS);
  const plusNames = new Set(
    Array.from(parseEnvList(process.env.SUBSCRIBESTAR_PLUS_TIER_NAMES), (value) =>
      value.toLowerCase(),
    ),
  );
  const proNames = new Set(
    Array.from(parseEnvList(process.env.SUBSCRIBESTAR_PRO_TIER_NAMES), (value) =>
      value.toLowerCase(),
    ),
  );

  if (args.tierId && proIds.has(args.tierId)) return "pro";
  if (args.tierId && plusIds.has(args.tierId)) return "plus";
  if (args.tierName && proNames.has(args.tierName.toLowerCase())) return "pro";
  if (args.tierName && plusNames.has(args.tierName.toLowerCase())) return "plus";
  return "";
}

export async function POST(request: Request) {
  try {
    const secret = process.env.SUBSCRIBESTAR_WEBHOOK_SECRET?.trim();
    if (!secret) {
      return NextResponse.json(
        { ok: false, error: "Webhook secret not configured." },
        { status: 500 },
      );
    }

    const bodyText = await request.text();
    const signature =
      request.headers.get("x-subscribestar-signature") ??
      request.headers.get("x-hub-signature-256") ??
      request.headers.get("x-signature") ??
      "";

    if (!signature || !verifySignature({ secret, body: bodyText, signature })) {
      return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 401 });
    }

    const payload = JSON.parse(bodyText) as Record<string, unknown>;
    const eventType = extractEventType(payload);
    const subscription = extractSubscription(payload);

    const subscriptionId =
      extractString(subscription.id) ||
      extractString((payload as Record<string, unknown>).subscription_id) ||
      extractString((payload.data as Record<string, unknown> | undefined)?.subscription_id);
    const customerId =
      extractString(subscription.customer_id) ||
      extractString((payload as Record<string, unknown>).customer_id) ||
      extractString((payload.data as Record<string, unknown> | undefined)?.customer_id);
    const tierId =
      extractString(subscription.tier_id) ||
      extractString((subscription.tier as Record<string, unknown> | undefined)?.id);
    const tierName =
      extractString(subscription.tier_name) ||
      extractString((subscription.tier as Record<string, unknown> | undefined)?.name) ||
      extractString((subscription.tier as Record<string, unknown> | undefined)?.title);

    if (!eventType || !subscriptionId) {
      return NextResponse.json({ ok: false, error: "Invalid webhook payload." }, { status: 400 });
    }

    const planId = resolvePlanId({ tierId, tierName: tierName.toLowerCase() });
    if (!planId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const admin = createAdminClient();

    let codeRow: SubscriptionCodeRow | null = null;
    const { data: subscriptionMatch } = await admin
      .from("subscription_codes")
      .select(
        "id, redeemed_by, status, subscribestar_customer_id, subscribestar_subscription_id",
      )
      .eq("subscribestar_subscription_id", subscriptionId)
      .maybeSingle();

    if (subscriptionMatch) {
      codeRow = subscriptionMatch as SubscriptionCodeRow;
    } else if (customerId) {
      const { data: customerMatch } = await admin
        .from("subscription_codes")
        .select(
          "id, redeemed_by, status, subscribestar_customer_id, subscribestar_subscription_id",
        )
        .eq("subscribestar_customer_id", customerId)
        .order("redeemed_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (customerMatch) {
        codeRow = customerMatch as SubscriptionCodeRow;
      }
    }

    if (!codeRow?.redeemed_by) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (!codeRow.subscribestar_subscription_id) {
      await admin
        .from("subscription_codes")
        .update({
          subscribestar_subscription_id: subscriptionId,
          subscribestar_customer_id: customerId || codeRow.subscribestar_customer_id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", codeRow.id);
    } else if (customerId && !codeRow.subscribestar_customer_id) {
      await admin
        .from("subscription_codes")
        .update({
          subscribestar_customer_id: customerId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", codeRow.id);
    }

    const periodEnd =
      parseDateCandidate(subscription.current_period_end) ||
      parseDateCandidate(subscription.current_period_end_at) ||
      parseDateCandidate(subscription.expires_at) ||
      parseDateCandidate((payload.data as Record<string, unknown> | undefined)?.current_period_end);
    const now = new Date();
    const nextExpiry = periodEnd ?? addDaysUtc(now, 30);

    if (eventType.includes("canceled") || eventType.includes("cancelled")) {
      const { error } = await admin.auth.admin.updateUserById(codeRow.redeemed_by, {
        user_metadata: {
          subscription_status: "canceled",
          subscription_source: "subscribestar",
        },
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true, status: "canceled" });
    }

    if (eventType.includes("expired")) {
      const { error } = await admin.auth.admin.updateUserById(codeRow.redeemed_by, {
        user_metadata: {
          subscription_plan: "free",
          subscription_status: "expired",
          subscription_expires_at: now.toISOString(),
          subscription_source: "subscribestar",
        },
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true, status: "expired" });
    }

    const { error } = await admin.auth.admin.updateUserById(codeRow.redeemed_by, {
      user_metadata: {
        subscription_plan: planId,
        subscription_status: "active",
        subscription_expires_at: nextExpiry.toISOString(),
        subscription_source: "subscribestar",
      },
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, status: "active" });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Webhook error.",
      },
      { status: 500 },
    );
  }
}
