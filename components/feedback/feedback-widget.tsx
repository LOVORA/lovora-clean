"use client";

import { useEffect, useState } from "react";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import { supabase } from "@/lib/supabase";

type SaveState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>(null);
  const [userReady, setUserReady] = useState(false);
  const { pushToast } = useToast();

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUserReady(Boolean(data.user));
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveState(null);

    try {
      const form = new FormData();
      form.append("message", message);
      form.append("pagePath", window.location.pathname);
      if (file) {
        form.append("screenshot", file);
      }

      const response = await fetch("/api/feedback", {
        method: "POST",
        body: form,
        credentials: "include",
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Could not send feedback.");
      }

      setMessage("");
      setFile(null);
      setSaveState({ type: "success", message: "Feedback sent. Thank you." });
      pushToast({ tone: "success", message: "Feedback sent. Thank you." });
    } catch (error) {
      setSaveState({
        type: "error",
        message: getFriendlyNetworkErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  }

  if (!userReady) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {open ? (
        <div className="w-[320px] rounded-[24px] border border-white/10 bg-[#0b0b16] p-4 shadow-[0_20px_70px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between">
            <div className="text-xs uppercase tracking-[0.2em] text-white/50">
              Feedback
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-white/60 hover:text-white"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              placeholder="What should we improve?"
              className="w-full rounded-[16px] border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
            />
            <label className="block text-xs text-white/60">
              Screenshot (optional)
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="mt-2 block w-full text-xs text-white/70"
              />
            </label>
            {saveState ? (
              <InlineBanner tone={saveState.type === "success" ? "success" : "error"}>
                {saveState.message}
              </InlineBanner>
            ) : null}
            <button
              type="submit"
              disabled={saving || message.trim().length === 0}
              className="w-full rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Sending..." : "Send feedback"}
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:border-white/20 hover:bg-white/10"
        >
          Feedback
        </button>
      )}
    </div>
  );
}
