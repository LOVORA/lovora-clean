"use client";

import { useState } from "react";

type SubscriptionCodeItem = {
  id: string;
  plan_id: string;
  status: string;
  redeemed_by: string | null;
  redeemed_at: string | null;
  expires_at: string | null;
  subscribestar_subscription_id: string | null;
  subscribestar_customer_id: string | null;
  created_at: string;
};

type SaveState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

export default function SubscriptionCodesPanel({
  initialCodes,
}: {
  initialCodes: SubscriptionCodeItem[];
}) {
  const [planId, setPlanId] = useState("plus");
  const [subscribestarSubscriptionId, setSubscribestarSubscriptionId] = useState("");
  const [subscribestarCustomerId, setSubscribestarCustomerId] = useState("");
  const [codes, setCodes] = useState<SubscriptionCodeItem[]>(initialCodes);
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>(null);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveState(null);
    setLastCode(null);

    try {
      const response = await fetch("/api/admin/subscriptions/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          planId,
          subscribestarSubscriptionId: subscribestarSubscriptionId.trim() || null,
          subscribestarCustomerId: subscribestarCustomerId.trim() || null,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; code?: string; planId?: string }
        | null;

      if (!response.ok || !payload?.ok || !payload.code) {
        throw new Error(payload?.error || "Could not create code.");
      }

      setLastCode(payload.code);
      setCodes((prev) => [
        {
          id: `temp-${Date.now()}`,
          plan_id: payload.planId ?? planId,
          status: "unused",
          redeemed_by: null,
          redeemed_at: null,
          expires_at: null,
          subscribestar_subscription_id: subscribestarSubscriptionId.trim() || null,
          subscribestar_customer_id: subscribestarCustomerId.trim() || null,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);

      setSaveState({ type: "success", message: "Code generated." });
      setSubscribestarSubscriptionId("");
      setSubscribestarCustomerId("");
    } catch (error) {
      setSaveState({
        type: "error",
        message: error instanceof Error ? error.message : "Could not create code.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!lastCode) return;
    try {
      await navigator.clipboard.writeText(lastCode);
      setSaveState({ type: "success", message: "Code copied to clipboard." });
    } catch {
      setSaveState({ type: "error", message: "Could not copy code." });
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6"
      >
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/45">
          Create access code
        </div>
        <h2 className="mt-3 text-2xl font-semibold text-white">New 30-day code</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-white/60">
          Create a one-time code for a Plus or Pro subscriber. Each code activates a
          30-day window starting at redemption.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.18em] text-white/40">
              Plan
            </div>
            <select
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
            >
              <option value="plus">Plus</option>
              <option value="pro">Pro</option>
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.18em] text-white/40">
              Subscribestar subscription ID
            </div>
            <input
              value={subscribestarSubscriptionId}
              onChange={(event) => setSubscribestarSubscriptionId(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
            />
          </label>
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.18em] text-white/40">
              Subscribestar customer ID
            </div>
            <input
              value={subscribestarCustomerId}
              onChange={(event) => setSubscribestarCustomerId(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Creating..." : "Generate code"}
          </button>
          {lastCode ? (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              Copy code
            </button>
          ) : null}
        </div>

        {lastCode ? (
          <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
            New code: <span className="font-semibold tracking-[0.15em]">{lastCode}</span>
          </div>
        ) : null}

        {saveState ? (
          <div
            className={
              saveState.type === "success"
                ? "mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100"
                : "mt-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100"
            }
          >
            {saveState.message}
          </div>
        ) : null}
      </form>

      <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6">
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/45">
          Recent codes
        </div>
        <div className="mt-4 overflow-hidden rounded-[24px] border border-white/10">
          <div className="grid grid-cols-[0.8fr_0.8fr_1fr_1.2fr] gap-3 border-b border-white/10 bg-black/20 px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-white/42">
            <div>Plan</div>
            <div>Status</div>
            <div>Redeemed</div>
            <div>Subscription ID</div>
          </div>
          {codes.length === 0 ? (
            <div className="px-4 py-6 text-sm text-white/60">No codes yet.</div>
          ) : (
            codes.map((code) => (
              <div
                key={code.id}
                className="grid grid-cols-[0.8fr_0.8fr_1fr_1.2fr] gap-3 border-b border-white/8 px-4 py-4 text-sm text-white/75 last:border-b-0"
              >
                <div className="text-white">{code.plan_id.toUpperCase()}</div>
                <div>{code.status}</div>
                <div>
                  {code.redeemed_by ? "Redeemed" : "Not used"}
                  {code.expires_at ? (
                    <div className="text-xs text-white/45">
                      Expires {new Date(code.expires_at).toLocaleDateString()}
                    </div>
                  ) : null}
                </div>
                <div className="break-all text-xs text-white/50">
                  {code.subscribestar_subscription_id || "—"}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
