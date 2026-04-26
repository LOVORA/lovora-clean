"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import { ACCOUNT_SESSION_REFRESH_EVENT } from "@/lib/account-session-events";

type AccountEntitlementsResponse = {
  ok: true;
  user: {
    id: string;
    email?: string;
  } | null;
  currentPlan?: string;
  tokenBalance?: number;
  tokensThisMonth?: number;
  nextResetAt?: string | null;
  createCharacterCost?: number;
  createPreviewRerollCost?: number;
  studioGenerateCost?: number;
  studioRerollCost?: number;
};

export function useAccountSession() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AccountEntitlementsResponse["user"]>(null);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [tokenBalance, setTokenBalance] = useState<number>(0);
  const [tokensThisMonth, setTokensThisMonth] = useState<number>(0);
  const [nextResetAt, setNextResetAt] = useState<string | null>(null);
  const [createCharacterCost, setCreateCharacterCost] = useState<number>(0);
  const [createPreviewRerollCost, setCreatePreviewRerollCost] = useState<number>(0);
  const [studioGenerateCost, setStudioGenerateCost] = useState<number>(0);
  const [studioRerollCost, setStudioRerollCost] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const payload = await fetchJson<AccountEntitlementsResponse>("/api/account/entitlements", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      setUser(payload.user ?? null);
      setCurrentPlan(typeof payload.currentPlan === "string" ? payload.currentPlan : null);
      setTokenBalance(typeof payload.tokenBalance === "number" ? payload.tokenBalance : 0);
      setTokensThisMonth(typeof payload.tokensThisMonth === "number" ? payload.tokensThisMonth : 0);
      setNextResetAt(typeof payload.nextResetAt === "string" ? payload.nextResetAt : null);
      setCreateCharacterCost(
        typeof payload.createCharacterCost === "number" ? payload.createCharacterCost : 0,
      );
      setCreatePreviewRerollCost(
        typeof payload.createPreviewRerollCost === "number"
          ? payload.createPreviewRerollCost
          : 0,
      );
      setStudioGenerateCost(
        typeof payload.studioGenerateCost === "number" ? payload.studioGenerateCost : 0,
      );
      setStudioRerollCost(
        typeof payload.studioRerollCost === "number" ? payload.studioRerollCost : 0,
      );
      setError(null);
    } catch (nextError) {
      setUser(null);
      setCurrentPlan(null);
      setTokenBalance(0);
      setTokensThisMonth(0);
      setNextResetAt(null);
      setCreateCharacterCost(0);
      setCreatePreviewRerollCost(0);
      setStudioGenerateCost(0);
      setStudioRerollCost(0);
      setError(getFriendlyNetworkErrorMessage(nextError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadWithGuard() {
      try {
        await refresh();
        if (!active) return;
      } catch {}
    }

    function handleRefresh() {
      if (!active) return;
      void refresh();
    }

    void loadWithGuard();
    window.addEventListener(ACCOUNT_SESSION_REFRESH_EVENT, handleRefresh);

    return () => {
      active = false;
      window.removeEventListener(ACCOUNT_SESSION_REFRESH_EVENT, handleRefresh);
    };
  }, [refresh]);

  return {
    loading,
    user,
    currentPlan,
    tokenBalance,
    tokensThisMonth,
    nextResetAt,
    createCharacterCost,
    createPreviewRerollCost,
    studioGenerateCost,
    studioRerollCost,
    error,
    refresh,
  };
}
