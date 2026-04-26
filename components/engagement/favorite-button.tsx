"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import type { CharacterEngagementSource } from "@/lib/engagement";

type FavoriteButtonProps = {
  source: CharacterEngagementSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
  initialFavorited?: boolean;
  initialCount?: number;
};

export default function FavoriteButton({
  source,
  builtInCharacterSlug,
  customCharacterId,
  initialFavorited = false,
  initialCount = 0,
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const { pushToast } = useToast();

  async function handleClick() {
    if (busy) return;
    setBusy(true);

    try {
      const payload = await fetchJson<{
        ok: true;
        favorited?: boolean;
        favoriteCount?: number;
      }>("/api/engagement/favorite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source,
          builtInCharacterSlug,
          customCharacterId,
        }),
      });

      setFavorited(payload.favorited === true);
      setCount(typeof payload.favoriteCount === "number" ? payload.favoriteCount : count);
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
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] backdrop-blur transition ${
        favorited
          ? "border-pink-300/30 bg-pink-300/15 text-pink-50"
          : "border-white/10 bg-black/35 text-white/72 hover:border-white/20 hover:bg-black/45"
      } disabled:cursor-not-allowed disabled:opacity-70`}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart className={`h-3.5 w-3.5 ${favorited ? "fill-current" : ""}`} />
      <span>{count}</span>
    </button>
  );
}
