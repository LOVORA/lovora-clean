"use client";

import { useMemo, useState } from "react";

type UserRow = {
  id: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
};

type SaveState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

type EditState = {
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionExpiresAt: string;
  tokenBalance: string;
};

function formatDateInput(value?: string) {
  if (!value) return "";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return "";
  const date = new Date(parsed);
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeUserLabel(user: UserRow) {
  if (user.display_name) return user.display_name;
  if (user.email) return user.email;
  return user.id;
}

export default function UserEntitlementsPanel({
  initialUsers,
  initialEntitlements,
}: {
  initialUsers: UserRow[];
  initialEntitlements: Record<string, EditState>;
}) {
  const [query, setQuery] = useState("");
  const [baselineEntitlements, setBaselineEntitlements] = useState(initialEntitlements);
  const [editState, setEditState] = useState<Record<string, EditState>>({});
  const [savingUserId, setSavingUserId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>(null);

  const users = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return initialUsers;
    return initialUsers.filter((user) => {
      const haystack = `${user.email ?? ""} ${user.display_name ?? ""} ${user.id}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [initialUsers, query]);

  function getState(userId: string) {
    return (
      editState[userId] ??
      baselineEntitlements[userId] ?? {
        subscriptionPlan: "free",
        subscriptionStatus: "active",
        subscriptionExpiresAt: "",
        tokenBalance: "",
      }
    );
  }

  function updateState(userId: string, patch: Partial<EditState>) {
    setEditState((prev) => ({
      ...prev,
      [userId]: {
        ...getState(userId),
        ...patch,
      },
    }));
  }

  async function handleSave(user: UserRow) {
    if (savingUserId) return;
    setSavingUserId(user.id);
    setSaveState(null);

    const state = getState(user.id);

    try {
      const response = await fetch("/api/admin/users/entitlements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: user.id,
          subscriptionPlan: state.subscriptionPlan,
          subscriptionStatus: state.subscriptionStatus,
          subscriptionExpiresAt: state.subscriptionExpiresAt || null,
          tokenBalance: state.tokenBalance.trim() === "" ? null : Number(state.tokenBalance),
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            error?: string;
            entitlements?: {
              subscriptionPlan?: string;
              subscriptionStatus?: string;
              subscriptionExpiresAt?: string | null;
              tokenBalance?: number | null;
            };
          }
        | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Could not update user.");
      }

      setBaselineEntitlements((prev) => ({
        ...prev,
        [user.id]: {
          subscriptionPlan:
            payload?.entitlements?.subscriptionPlan ?? state.subscriptionPlan,
          subscriptionStatus:
            payload?.entitlements?.subscriptionStatus ?? state.subscriptionStatus,
          subscriptionExpiresAt:
            payload?.entitlements?.subscriptionExpiresAt ?? state.subscriptionExpiresAt,
          tokenBalance:
            typeof payload?.entitlements?.tokenBalance === "number"
              ? String(payload.entitlements.tokenBalance)
              : state.tokenBalance,
        },
      }));
      updateState(user.id, {
        subscriptionPlan: payload?.entitlements?.subscriptionPlan ?? state.subscriptionPlan,
        subscriptionStatus:
          payload?.entitlements?.subscriptionStatus ?? state.subscriptionStatus,
        subscriptionExpiresAt:
          payload?.entitlements?.subscriptionExpiresAt ?? state.subscriptionExpiresAt,
        tokenBalance:
          typeof payload?.entitlements?.tokenBalance === "number"
            ? String(payload.entitlements.tokenBalance)
            : state.tokenBalance,
      });
      setSaveState({
        type: "success",
        message: `Updated ${normalizeUserLabel(user)}.`,
      });
    } catch (error) {
      setSaveState({
        type: "error",
        message: error instanceof Error ? error.message : "Could not update user.",
      });
    } finally {
      setSavingUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-4">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by email, name, or user id"
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
        />
      </div>

      {saveState ? (
        <div
          className={
            saveState.type === "success"
              ? "rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100"
              : "rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100"
          }
        >
          {saveState.message}
        </div>
      ) : null}

      <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6">
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/45">
          Users
        </div>
        <div className="mt-4 space-y-4">
          {users.length === 0 ? (
            <div className="text-sm text-white/60">No users found.</div>
          ) : (
            users.map((user) => {
              const state = getState(user.id);
              const baseline = baselineEntitlements[user.id];
              const liveBalance =
                baseline?.tokenBalance?.trim() && !Number.isNaN(Number(baseline.tokenBalance))
                  ? Number(baseline.tokenBalance)
                  : 0;
              const nextBalance =
                state.tokenBalance.trim() && !Number.isNaN(Number(state.tokenBalance))
                  ? Number(state.tokenBalance)
                  : null;
              return (
                <div
                  key={user.id}
                  className="rounded-[24px] border border-white/10 bg-black/20 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-white">
                        {normalizeUserLabel(user)}
                      </div>
                      <div className="text-xs text-white/45">{user.id}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSave(user)}
                      disabled={savingUserId === user.id}
                      className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingUserId === user.id ? "Saving..." : "Save"}
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-4">
                    <label className="space-y-2">
                      <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                        Plan
                      </div>
                      <select
                        value={state.subscriptionPlan}
                        onChange={(event) =>
                          updateState(user.id, { subscriptionPlan: event.target.value })
                        }
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
                      >
                        <option value="free">Free</option>
                        <option value="plus">Plus</option>
                        <option value="pro">Pro</option>
                      </select>
                    </label>

                    <label className="space-y-2">
                      <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                        Status
                      </div>
                      <select
                        value={state.subscriptionStatus}
                        onChange={(event) =>
                          updateState(user.id, { subscriptionStatus: event.target.value })
                        }
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
                      >
                        <option value="active">Active</option>
                        <option value="canceled">Canceled</option>
                        <option value="expired">Expired</option>
                      </select>
                    </label>

                    <label className="space-y-2">
                      <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                        Expires (UTC)
                      </div>
                      <input
                        type="date"
                        value={formatDateInput(state.subscriptionExpiresAt)}
                        onChange={(event) =>
                          updateState(user.id, { subscriptionExpiresAt: event.target.value })
                        }
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
                      />
                    </label>

                    <label className="space-y-2">
                      <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                        Token balance
                      </div>
                      <input
                        inputMode="numeric"
                        value={state.tokenBalance}
                        onChange={(event) =>
                          updateState(user.id, { tokenBalance: event.target.value })
                        }
                        placeholder="leave blank"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
                      />
                      <div className="text-xs text-white/45">
                        Current live balance: {liveBalance} tokens
                        {nextBalance !== null && nextBalance !== liveBalance
                          ? ` • new target balance ${nextBalance} • resulting change ${nextBalance - liveBalance > 0 ? "+" : ""}${nextBalance - liveBalance}`
                          : ""}
                      </div>
                    </label>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
