"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import InlineBanner from "@/components/ui/inline-banner";
import { sanitizeNextPath } from "@/lib/navigation";
import { useAccountSession } from "@/components/auth/use-account-session";

type AuthGuardProps = {
  children: ReactNode;
};

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { loading, user, error } = useAccountSession();

  const nextPath = useMemo(() => {
    if (typeof window === "undefined") {
      return sanitizeNextPath(pathname);
    }

    const query = window.location.search.startsWith("?")
      ? window.location.search.slice(1)
      : window.location.search;

    return sanitizeNextPath(query ? `${pathname}?${query}` : pathname);
  }, [pathname]);

  useEffect(() => {
    if (loading) return;
    if (user?.id) return;
    router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
  }, [loading, nextPath, router, user]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-white/70">
        Checking your account...
      </div>
    );
  }

  if (!user?.id) {
    return error ? (
      <InlineBanner tone="info">
        {error.includes("Network")
          ? "We could not verify your session right now. Redirecting you back to login."
          : "Your session is no longer active. Redirecting you back to login."}
      </InlineBanner>
    ) : null;
  }

  return <>{children}</>;
}
