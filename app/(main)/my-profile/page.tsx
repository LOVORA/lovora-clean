"use client";

import { FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/auth/auth-guard";
import InlineBanner from "@/components/ui/inline-banner";
import { fetchJson } from "@/lib/api-client";
import { buildMonetizationSnapshot } from "@/lib/monetization";
import { getTokenReasonLabel } from "@/lib/token-balance";
import { getCurrentPlanNarrative } from "@/lib/monetization-copy";
import { clearLegacyLovoraLocalData, supabase } from "@/lib/supabase";

type Summary = {
  user: Pick<User, "id" | "email" | "user_metadata" | "app_metadata" | "aud" | "created_at">;
  profile: {
    id: string;
    email: string | null;
    display_name: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
  };
  characterCount: number;
  conversationCount: number;
  publicCharacterCount: number;
  rerollsThisMonth: number;
  messagesThisMonth: number;
  tokenBalance: number;
  tokenAllowance: number;
  tokenLedgerRows: Array<{ delta: number; reason: string; created_at: string }>;
  tokenSpentThisMonth: number;
  nextTokenResetAt: string;
};

function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string | number;
  helper?: string;
}) {
  return (
    <div className="rounded-[26px] border border-white/10 bg-white/[0.04] p-5">
      <div className="text-[11px] uppercase tracking-[0.24em] text-white/40">{label}</div>
      <div className="mt-3 text-2xl font-semibold text-white">{value}</div>
      {helper ? <div className="mt-2 text-sm text-white/55">{helper}</div> : null}
    </div>
  );
}

export default function MyProfilePage() {
  const router = useRouter();

  const [summary, setSummary] = useState<Summary | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [redeemCode, setRedeemCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    try {
      const payload = await fetchJson<{ profileSummary: Summary }>("/api/account/profile", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      const nextSummary = payload.profileSummary;
      setSummary(nextSummary);
      setDisplayName(nextSummary.profile.display_name ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleNameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingName) return;

    setSavingName(true);
    setBanner(null);
    setError(null);

    try {
      await fetchJson("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ displayName }),
      });
      setBanner("Display name updated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update name.");
    } finally {
      setSavingName(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingPassword) return;

    setSavingPassword(true);
    setBanner(null);
    setError(null);

    try {
      if (password.trim().length < 8) {
        throw new Error("Password must be at least 8 characters.");
      }

      await fetchJson("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      setPassword("");
      setBanner("Password updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout(scope: "local" | "global") {
    if (signingOut) return;

    setSigningOut(true);
    setError(null);

    try {
      await supabase.auth.signOut({ scope });
      clearLegacyLovoraLocalData();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign out.");
      setSigningOut(false);
    }
  }

  async function handleRedeem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (redeeming) return;
    setRedeeming(true);
    setBanner(null);
    setError(null);

    try {
      const response = await fetch("/api/subscriptions/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: redeemCode }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; plan?: string; expiresAt?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Could not redeem code.");
      }

      setRedeemCode("");
      setBanner(
        `Code redeemed. ${payload?.plan?.toUpperCase() ?? "Plan"} active until ${
          payload?.expiresAt ? new Date(payload.expiresAt).toLocaleDateString() : "next cycle"
        }.`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not redeem code.");
    } finally {
      setRedeeming(false);
    }
  }

  return (
    <AuthGuard>
      <main className="min-h-screen bg-[#07070b] px-6 py-10 text-white md:py-12">
        <div className="mx-auto max-w-5xl space-y-6">
          <header className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-6 md:p-8">
            <div className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              My Profile
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-5xl">
              Account, plan, and security.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 md:text-base">
              Keep your account details clean, watch your current plan usage, and
              control your active sessions from one place.
            </p>
          </header>

          {error ? (
            <InlineBanner tone="error">
              {error}
            </InlineBanner>
          ) : null}

          {banner ? (
            <InlineBanner tone="success">
              {banner}
            </InlineBanner>
          ) : null}

          {loading || !summary ? (
            <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 text-white/70">
              Loading profile...
            </div>
          ) : (
            <>
              {(() => {
                const monetization = buildMonetizationSnapshot({
                  user: summary.user,
                  usage: {
                    characterCount: summary.characterCount,
                    conversationCount: summary.conversationCount,
                    publicCharacterCount: summary.publicCharacterCount,
                    rerollsThisMonth: summary.rerollsThisMonth,
                    messagesThisMonth: summary.messagesThisMonth,
                  },
                });
                const subscriptionMeta =
                  typeof summary.user.user_metadata === "object" && summary.user.user_metadata
                    ? (summary.user.user_metadata as Record<string, unknown>)
                    : {};
                const subscriptionPlan =
                  typeof subscriptionMeta.subscription_plan === "string"
                    ? subscriptionMeta.subscription_plan
                    : null;
                const subscriptionStatus =
                  typeof subscriptionMeta.subscription_status === "string"
                    ? subscriptionMeta.subscription_status
                    : null;
                const subscriptionExpiresAt =
                  typeof subscriptionMeta.subscription_expires_at === "string"
                    ? subscriptionMeta.subscription_expires_at
                    : null;

                return (
                  <>
                    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                      <StatCard
                        label="Current plan"
                        value={monetization.currentPlan.label}
                        helper={monetization.currentPlan.chatLimitLabel}
                      />
                      <StatCard
                        label="Monthly messages"
                        value={summary.messagesThisMonth}
                        helper={monetization.messageUsageLabel}
                      />
                      <StatCard
                        label="Messages left"
                        value={monetization.remainingMessages}
                        helper="Current monthly remaining"
                      />
                      <StatCard
                        label="Email"
                        value={summary.user.email ?? "-"}
                        helper="Primary login email"
                      />
                    </section>

                    <section className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
                            Token activity
                          </div>
                          <h3 className="mt-3 text-2xl font-semibold text-white">
                            Recent token usage
                          </h3>
                          <p className="mt-2 text-sm leading-7 text-white/60">
                            {summary.tokenSpentThisMonth} tokens spent this month. Allowance{" "}
                            {summary.tokenAllowance} and reset{" "}
                            {new Date(summary.nextTokenResetAt).toLocaleDateString()}.
                          </p>
                        </div>
                        <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">
                          Balance {summary.tokenBalance}
                        </div>
                      </div>

                      <div className="mt-4 overflow-hidden rounded-[22px] border border-white/10">
                        <div className="grid grid-cols-[0.7fr_1fr_1fr] gap-3 border-b border-white/10 bg-black/20 px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-white/42">
                          <div>Delta</div>
                          <div>Reason</div>
                          <div>Date</div>
                        </div>
                        {summary.tokenLedgerRows.length === 0 ? (
                          <div className="px-4 py-4 text-sm text-white/60">
                            No token activity yet.
                          </div>
                        ) : (
                          summary.tokenLedgerRows.map((row) => (
                            <div
                              key={`${row.created_at}-${row.reason}`}
                              className="grid grid-cols-[0.7fr_1fr_1fr] gap-3 border-b border-white/5 px-4 py-3 text-sm text-white/72 last:border-b-0"
                            >
                              <div className={row.delta < 0 ? "text-rose-200" : "text-emerald-200"}>
                                {row.delta}
                              </div>
                              <div>{getTokenReasonLabel(row.reason)}</div>
                              <div className="text-white/50">
                                {new Date(row.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="mt-4 rounded-[18px] border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/60">
                        If something feels off, send us feedback and we’ll look into it.
                      </div>
                    </section>

                    <section className="rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(217,70,239,0.12),rgba(255,255,255,0.03))] p-6">
                      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-2xl">
                          <div className="text-[11px] uppercase tracking-[0.22em] text-fuchsia-200/78">
                            Plan status
                          </div>
                          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                            {monetization.currentPlan.label} access
                          </h2>
                          <p className="mt-3 text-sm leading-7 text-white/66">
                            {getCurrentPlanNarrative(monetization.currentPlan.id)}{" "}
                            Current chat access on this plan:{" "}
                            {monetization.currentPlan.chatLimitLabel}.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <a
                            href="/pricing"
                            className="rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90"
                          >
                            View plans
                          </a>
                          <a
                            href="/create-character"
                            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
                          >
                            Create character
                          </a>
                        </div>
                      </div>

                      <div className="mt-6 grid gap-4 md:grid-cols-3">
                        <StatCard
                          label="Messages"
                          value={`${monetization.remainingMessages} left`}
                          helper={monetization.messageUsageLabel}
                        />
                        <StatCard
                          label="Characters"
                          value={`${monetization.remainingCharacterSlots} left`}
                          helper={monetization.slotUsageLabel}
                        />
                        <StatCard
                          label="Image rerolls"
                          value={`${monetization.remainingRerolls} left`}
                          helper={monetization.rerollUsageLabel}
                        />
                      </div>
                    </section>

                    <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                      <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
                        <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
                          Redeem access
                        </div>
                        <h3 className="mt-3 text-2xl font-semibold text-white">
                          Activate a Subscribestar code
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-white/60">
                          Enter your one-time code to unlock Plus or Pro for 30 days from
                          the moment of redemption.
                        </p>
                        <form onSubmit={handleRedeem} className="mt-4 flex flex-col gap-3">
                          <input
                            value={redeemCode}
                            onChange={(event) => setRedeemCode(event.target.value)}
                            placeholder="Enter your code"
                            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
                          />
                          <button
                            type="submit"
                            disabled={redeeming || !redeemCode.trim()}
                            className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {redeeming ? "Redeeming..." : "Redeem code"}
                          </button>
                        </form>
                      </div>

                      <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
                        <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
                          Subscription status
                        </div>
                        <h3 className="mt-3 text-2xl font-semibold text-white">
                          {subscriptionPlan
                            ? `${subscriptionPlan.toUpperCase()} plan`
                            : "No active subscription"}
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-white/60">
                          {subscriptionStatus
                            ? `Status: ${subscriptionStatus}.`
                            : "Redeem a code to activate a plan."}{" "}
                          {subscriptionExpiresAt
                            ? `Active until ${new Date(
                                subscriptionExpiresAt,
                              ).toLocaleDateString()}.`
                            : null}
                        </p>
                      </div>
                    </section>
                  </>
                );
              })()}

              <section className="grid gap-4 md:grid-cols-3">
                <StatCard
                  label="Custom Characters"
                  value={summary.characterCount}
                  helper="Saved in your account"
                />
                <StatCard
                  label="Conversations"
                  value={summary.conversationCount}
                  helper="Custom chat history"
                />
                <StatCard
                  label="Public Characters"
                  value={summary.publicCharacterCount}
                  helper="Visible in community"
                />
              </section>

              <section className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={handleNameSubmit}
                  className="rounded-[30px] border border-white/10 bg-white/[0.04] p-6"
                >
                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold tracking-tight">Profile</h2>
                    <p className="text-sm leading-6 text-white/58">
                      Update the name shown across your account surfaces.
                    </p>
                  </div>

                  <div className="mt-5 space-y-2">
                    <label htmlFor="displayName" className="block text-sm text-white/80">
                      Display name
                    </label>
                    <input
                      id="displayName"
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/10 bg-black/30 px-4 text-white outline-none transition focus:border-white/30"
                      placeholder="Your name"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingName}
                    className="mt-5 h-12 rounded-2xl bg-white px-5 font-medium text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingName ? "Saving..." : "Save display name"}
                  </button>
                </form>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="rounded-[30px] border border-white/10 bg-white/[0.04] p-6"
                >
                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold tracking-tight">Password</h2>
                    <p className="text-sm leading-6 text-white/58">
                      Set a stronger password for this account.
                    </p>
                  </div>

                  <div className="mt-5 space-y-2">
                    <label htmlFor="password" className="block text-sm text-white/80">
                      New password
                    </label>
                    <input
                      id="password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/10 bg-black/30 px-4 text-white outline-none transition focus:border-white/30"
                      placeholder="New password"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="mt-5 h-12 rounded-2xl bg-white px-5 font-medium text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingPassword ? "Updating..." : "Update password"}
                  </button>
                </form>
              </section>

              <section className="rounded-[30px] border border-white/10 bg-white/[0.04] p-6">
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold tracking-tight">Sessions</h2>
                  <p className="text-sm leading-6 text-white/58">
                    Sign out this device or end active sessions everywhere.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleLogout("local")}
                    disabled={signingOut}
                    className="h-12 rounded-2xl border border-white/15 px-5 text-white transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {signingOut ? "Signing out..." : "Logout this device"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLogout("global")}
                    disabled={signingOut}
                    className="h-12 rounded-2xl bg-red-500/90 px-5 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {signingOut ? "Signing out..." : "Logout all devices"}
                  </button>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}
