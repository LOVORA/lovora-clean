"use client";

import { ReactNode, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import InlineBanner from "@/components/ui/inline-banner";
import { sanitizeNextPath } from "@/lib/navigation";
import { useAccountSession } from "@/components/auth/use-account-session";

type ProtectedRouteProps = {
  children: ReactNode;
};

export default function ProtectedRoute({
  children,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { loading, user, error } = useAccountSession();

  const nextPath = useMemo(() => sanitizeNextPath(pathname || "/chats"), [pathname]);

  useEffect(() => {
    if (loading) return;
    if (user?.id) return;
    router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
  }, [loading, nextPath, router, user]);

  if (loading) {
    return (
      <div className="rounded-[28px] border border-white/10 bg-white/5 p-6 text-white/70">
        Checking your account...
      </div>
    );
  }

  if (!user?.id) {
    return error ? (
      <InlineBanner tone="info">
        {error.includes("Network")
          ? "We could not reach the account service. Redirecting you to login."
          : "Your session expired. Redirecting you to login."}
      </InlineBanner>
    ) : null;
  }

  return <>{children}</>;
}
