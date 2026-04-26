"use client";

import { ThumbsUp } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

type LikeButtonProps = {
  customCharacterId: string;
  initialLiked?: boolean;
  initialCount?: number;
};

export default function LikeButton({
  customCharacterId,
  initialLiked = false,
  initialCount = 0,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const { pushToast } = useToast();

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    try {
      const payload = await fetchJson<{
        ok: true;
        liked?: boolean;
        likeCount?: number;
      }>("/api/engagement/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customCharacterId }),
      });
      setLiked(payload.liked === true);
      setCount(typeof payload.likeCount === "number" ? payload.likeCount : count);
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
        liked
          ? "border-cyan-300/30 bg-cyan-400/15 text-cyan-50"
          : "border-white/10 bg-white/5 text-white/82 hover:border-white/20 hover:bg-white/10"
      } disabled:cursor-not-allowed disabled:opacity-70`}
    >
      <ThumbsUp className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
      <span>{count}</span>
    </button>
  );
}
