"use client";

import { useState } from "react";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import {
  CONTENT_REPORT_REASONS,
  type ContentReportReason,
} from "@/lib/content-reports";

type ReportCharacterButtonProps = {
  customCharacterId: string;
  pagePath: string;
  compact?: boolean;
};

export default function ReportCharacterButton({
  customCharacterId,
  pagePath,
  compact = false,
}: ReportCharacterButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ContentReportReason>(CONTENT_REPORT_REASONS[0]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { pushToast } = useToast();

  async function handleSubmit() {
    if (saving) return;
    setSaving(true);
    setError(null);

    try {
      await fetchJson("/api/reports/content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          customCharacterId,
          pagePath,
          reason,
          message,
        }),
      });

      pushToast({
        tone: "success",
        message: "Report sent. We will review it shortly.",
      });
      setMessage("");
      setOpen(false);
    } catch (nextError) {
      const friendly = getFriendlyNetworkErrorMessage(nextError);
      setError(friendly);
      pushToast({
        tone: "error",
        message: friendly,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={
          compact
            ? "rounded-full border border-white/12 bg-black/35 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/82 backdrop-blur transition hover:border-white/20 hover:bg-white/10"
            : "rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm text-amber-100 transition hover:border-amber-400/35 hover:bg-amber-400/15"
        }
      >
        Report
      </button>

      {open ? (
        <div className="mt-3 rounded-[22px] border border-white/10 bg-black/30 p-4">
          <div className="text-[11px] uppercase tracking-[0.18em] text-white/45">
            Moderation report
          </div>
          <div className="mt-3 grid gap-3">
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value as ContentReportReason)}
              className="rounded-2xl border border-white/10 bg-[#0c1020] px-4 py-3 text-sm text-white outline-none"
            >
              {CONTENT_REPORT_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Optional notes for review"
              className="rounded-2xl border border-white/10 bg-[#0c1020] px-4 py-3 text-sm text-white outline-none"
            />
            {error ? <InlineBanner tone="error">{error}</InlineBanner> : null}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving}
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:opacity-90 disabled:opacity-60"
              >
                {saving ? "Sending..." : "Send report"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={saving}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/82 transition hover:border-white/20 hover:bg-white/10 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
