"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

export function DeleteImageButton({
  imageId,
  characterId,
}: {
  imageId: string;
  characterId: string;
}) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const { pushToast } = useToast();

  return (
    <button
      type="button"
      onClick={async () => {
        if (isDeleting) return;
        setIsDeleting(true);
        try {
          await fetchJson<{ ok: true }>("/api/image/delete", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ imageId, characterId }),
          });
          pushToast({ tone: "success", message: "Image deleted." });
          router.refresh();
        } catch (error) {
          pushToast({
            tone: "error",
            message: getFriendlyNetworkErrorMessage(error),
          });
        } finally {
          setIsDeleting(false);
        }
      }}
      disabled={isDeleting}
      className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs uppercase tracking-[0.16em] text-rose-100 transition hover:border-rose-400/35 hover:bg-rose-400/15 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isDeleting ? "Deleting..." : "Delete"}
    </button>
  );
}
