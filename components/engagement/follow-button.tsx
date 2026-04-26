"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

type FollowButtonProps = {
  creatorUserId: string;
  initialFollowing?: boolean;
  initialFollowerCount?: number;
};

export default function FollowButton({
  creatorUserId,
  initialFollowing = false,
  initialFollowerCount = 0,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(initialFollowerCount);
  const [busy, setBusy] = useState(false);
  const { pushToast } = useToast();

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    try {
      const payload = await fetchJson<{
        ok: true;
        following?: boolean;
        followerCount?: number;
      }>("/api/engagement/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorUserId }),
      });
      setFollowing(payload.following === true);
      setCount(typeof payload.followerCount === "number" ? payload.followerCount : count);
    } catch (error) {
      pushToast({
        tone: "error",
        message: getFriendlyNetworkErrorMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
        following
          ? "border-fuchsia-300/30 bg-fuchsia-400/15 text-fuchsia-50"
          : "border-white/10 bg-white/5 text-white/82 hover:border-white/20 hover:bg-white/10"
      } disabled:cursor-not-allowed disabled:opacity-70`}
    >
      <UserPlus className="h-4 w-4" />
      <span>{following ? "Following" : "Follow"}</span>
      <span className="text-white/55">{count}</span>
    </button>
  );
}
