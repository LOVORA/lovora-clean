"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

type MyCharacterCommunityToggleProps = {
  slug: string;
  initialVisibility: "private" | "public";
  initialPublicHref: string | null;
  initialCommunityHref: string | null;
};

export default function MyCharacterCommunityToggle({
  slug,
  initialVisibility,
  initialPublicHref,
  initialCommunityHref,
}: MyCharacterCommunityToggleProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [visibility, setVisibility] = useState<"private" | "public">(initialVisibility);
  const [publicHref, setPublicHref] = useState<string | null>(initialPublicHref);
  const [communityHref, setCommunityHref] = useState<string | null>(initialCommunityHref);
  const [banner, setBanner] = useState<null | { tone: "success" | "error"; message: string }>(
    null,
  );

  const isPublic = visibility === "public";

  function handleToggle(nextPublic: boolean) {
    startTransition(async () => {
      try {
        const payload = await fetchJson<{
          ok: true;
          visibility: "private" | "public";
          publicShareHref: string | null;
          publicDetailHref: string | null;
        }>("/api/account/characters/community-visibility", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            slug,
            showInCommunity: nextPublic,
          }),
        });

        setVisibility(payload.visibility);
        setPublicHref(payload.publicShareHref);
        setCommunityHref(payload.publicDetailHref);
        const message =
          payload.visibility === "public"
            ? "Character is now live in Community."
            : "Character is now private again.";
        setBanner({ tone: "success", message });
        pushToast({ tone: "success", message });
        router.refresh();
      } catch (error) {
        const message = getFriendlyNetworkErrorMessage(error);
        setBanner({ tone: "error", message });
        pushToast({ tone: "error", message });
      }
    });
  }

  return (
    <div className="space-y-3">
      {banner ? <InlineBanner tone={banner.tone}>{banner.message}</InlineBanner> : null}
      <div className="rounded-[16px] border border-white/10 bg-white/[0.04] p-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">
              Community visibility
            </div>
            <div className="mt-1 text-sm text-white/78">
              {isPublic ? "Live and discoverable." : "Only visible to you."}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleToggle(!isPublic)}
            disabled={isPending}
            className={
              isPublic
                ? "inline-flex min-w-[136px] items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/15 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-60"
                : "inline-flex min-w-[136px] items-center justify-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/88 transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            {isPending
              ? "Updating..."
              : isPublic
                ? "Hide from Community"
                : "Show in Community"}
          </button>
        </div>

        {isPublic ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {communityHref ? (
              <Link
                href={communityHref}
                className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-100 transition hover:bg-cyan-400/15"
              >
                Open Community page
              </Link>
            ) : null}
            {publicHref ? (
              <Link
                href={publicHref}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/78 transition hover:border-white/20 hover:bg-white/10"
              >
                Public link ready
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
