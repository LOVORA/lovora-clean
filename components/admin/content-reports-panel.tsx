"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

type ReportRow = {
  id: string;
  status: string;
  reason: string;
  message: string | null;
  page_path: string;
  created_at: string;
  custom_character_id: string;
  character_name: string;
  character_slug: string;
  public_share_id: string | null;
  visibility: string | null;
  community_listed: boolean;
  chat_enabled: boolean;
  admin_featured: boolean;
};

type SaveState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

const ACTIONS = [
  { value: "mark_reviewed", label: "Mark reviewed" },
  { value: "hide_from_community", label: "Hide from community" },
  { value: "unpublish", label: "Unpublish" },
  { value: "disable_chat", label: "Disable chat" },
  { value: "feature", label: "Feature" },
  { value: "unfeature", label: "Unfeature" },
] as const;

export default function ContentReportsPanel({ initialReports }: { initialReports: ReportRow[] }) {
  const [reports, setReports] = useState(initialReports);
  const [filter, setFilter] = useState<"new" | "resolved" | "all">("new");
  const [saveState, setSaveState] = useState<SaveState>(null);
  const { pushToast } = useToast();

  const filtered = useMemo(() => {
    if (filter === "all") return reports;
    return reports.filter((report) => report.status === filter);
  }, [filter, reports]);

  async function runAction(reportId: string, action: (typeof ACTIONS)[number]["value"]) {
    setSaveState(null);
    try {
      await fetchJson("/api/admin/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reportId, action }),
      });

      setReports((current) =>
        current.map((item) =>
          item.id === reportId
            ? {
                ...item,
                status: "resolved",
                community_listed:
                  action === "hide_from_community" || action === "unpublish"
                    ? false
                    : item.community_listed,
                visibility: action === "unpublish" ? "private" : item.visibility,
                chat_enabled: action === "disable_chat" ? false : item.chat_enabled,
                admin_featured:
                  action === "feature" ? true : action === "unfeature" ? false : item.admin_featured,
              }
            : item,
        ),
      );
      const message = action === "mark_reviewed" ? "Report reviewed." : "Moderation action applied.";
      setSaveState({ type: "success", message });
      pushToast({ tone: "success", message });
    } catch (error) {
      const message = getFriendlyNetworkErrorMessage(error);
      setSaveState({ type: "error", message });
      pushToast({ tone: "error", message });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        {[
          { value: "new", label: "Unread" },
          { value: "resolved", label: "Resolved" },
          { value: "all", label: "All" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value as "new" | "resolved" | "all")}
            className={
              filter === item.value
                ? "rounded-full border border-cyan-400/25 bg-cyan-400/12 px-4 py-2 text-sm font-medium text-cyan-100"
                : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/72 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {saveState ? (
        <InlineBanner tone={saveState.type === "success" ? "success" : "error"}>
          {saveState.message}
        </InlineBanner>
      ) : null}

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6 text-sm text-white/60">
            No reports in this view.
          </div>
        ) : (
          filtered.map((report) => (
            <article
              key={report.id}
              className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                    {new Date(report.created_at).toLocaleString()}
                  </div>
                  <div className="mt-2 text-lg font-semibold text-white">{report.character_name}</div>
                  <div className="mt-1 text-sm text-white/60">{report.reason}</div>
                  <div className="mt-1 text-sm text-white/45">{report.page_path}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                    {report.status}
                  </span>
                  {report.community_listed ? (
                    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100">
                      community live
                    </span>
                  ) : null}
                  {!report.chat_enabled ? (
                    <span className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs text-rose-100">
                      chat off
                    </span>
                  ) : null}
                </div>
              </div>

              {report.message ? (
                <p className="mt-4 text-sm leading-7 text-white/78">{report.message}</p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/admin/characters/community/${report.custom_character_id}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/82 transition hover:border-white/20 hover:bg-white/10"
                >
                  Open editor
                </Link>
                {report.public_share_id ? (
                  <Link
                    href={`/characters/public/${report.public_share_id}`}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/82 transition hover:border-white/20 hover:bg-white/10"
                  >
                    Public detail
                  </Link>
                ) : null}
                <Link
                  href={`/community/${report.character_slug}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/82 transition hover:border-white/20 hover:bg-white/10"
                >
                  Community page
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {ACTIONS.map((action) => (
                  <button
                    key={action.value}
                    type="button"
                    onClick={() => runAction(report.id, action.value)}
                    className="rounded-full border border-white/10 bg-black/20 px-3 py-2 text-xs text-white/80 transition hover:border-white/20 hover:bg-white/10"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
