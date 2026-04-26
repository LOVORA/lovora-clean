"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast-provider";
import { logger } from "@/lib/logger";
import { supabase } from "../../lib/supabase";

type StartChatButtonProps = {
  characterSlug: string;
  characterName: string;
  characterGreeting: string;
};

export default function StartChatButton({
  characterSlug,
  characterName,
}: StartChatButtonProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleStartChat() {
    if (loading) return;

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push(`/login?next=${encodeURIComponent(`/chat/${characterSlug}`)}`);
        return;
      }

      const response = await fetch(
        `/api/chat/bootstrap?slug=${encodeURIComponent(characterSlug)}`,
        {
          credentials: "include",
        },
      );
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || `Could not open chat with ${characterName}.`);
      }

      router.push(`/chat/${characterSlug}`);
    } catch (error) {
      logger.error("START_CHAT_BUTTON_FAILED", {
        characterSlug,
        error,
      });
      pushToast({
        tone: "error",
        message: "Could not open this chat right now. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleStartChat}
      disabled={loading}
      className="inline-flex rounded-full bg-white px-6 py-3 font-medium text-black transition hover:opacity-90 disabled:opacity-60"
    >
      {loading ? "Opening chat..." : `Chat with ${characterName}`}
    </button>
  );
}
