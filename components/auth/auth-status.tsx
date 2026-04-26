"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAccountSession } from "@/components/auth/use-account-session";
import { useToast } from "@/components/ui/toast-provider";

function clearLegacyLovoraLocalData() {
  if (typeof window === "undefined") return;

  const keys = [
    "lovora.favorite.characters",
    "lovora.recent.characters",
    "lovora.home.onboarding.dismissed",
  ];

  for (const key of keys) {
    try {
      window.localStorage.removeItem(key);
    } catch {}
  }
}

export default function AuthStatus() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { pushToast } = useToast();
  const { loading, user, currentPlan, tokenBalance, tokensThisMonth, nextResetAt } = useAccountSession();

  const tokenMeta = useMemo(() => {
    const resetLabel = nextResetAt
      ? new Date(nextResetAt).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        })
      : null;

    return {
      label: `${tokenBalance} tokens`,
      helper:
        typeof tokensThisMonth === "number" && tokensThisMonth > 0
          ? `${currentPlan ?? "plan"} allowance ${tokensThisMonth}${resetLabel ? ` • resets ${resetLabel}` : ""}`
          : "Free plan • 0 monthly allowance",
    };
  }, [currentPlan, nextResetAt, tokenBalance, tokensThisMonth]);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      clearLegacyLovoraLocalData();
      window.location.href = "/";
    } catch {
      pushToast({
        tone: "error",
        message: "Could not log out right now. Please try again.",
      });
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
        >
          Login
        </Link>
        <Link
          href="/sign-up"
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:opacity-90"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div
        title={tokenMeta.helper}
        className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-100"
      >
        <div>{tokenMeta.label}</div>
        <div className="hidden text-[10px] font-medium text-emerald-100/75 xl:block">
          {tokenMeta.helper}
        </div>
      </div>
      <Link
        href="/my-profile"
        className="max-w-[220px] truncate rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
      >
        {user.email || "My profile"}
      </Link>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="rounded-full border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm text-rose-100 transition hover:border-rose-400/30 hover:bg-rose-400/15 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoggingOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  );
}
