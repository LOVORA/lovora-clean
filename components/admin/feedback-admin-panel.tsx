"use client";

import { useMemo, useState } from "react";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

type FeedbackRow = {
  id: string;
  user_id: string | null;
  page_path: string;
  message: string;
  screenshot_url: string | null;
  current_plan: string | null;
  feature_context: string | null;
  user_agent: string | null;
  token_balance: number | null;
  report_kind: string;
  subject: string | null;
  reporter_email: string | null;
  status: string;
  created_at: string;
};

type SaveState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

export default function FeedbackAdminPanel({
  initialReports,
}: {
  initialReports: FeedbackRow[];
}) {
  const [filter, setFilter] = useState<"all" | "new" | "resolved">("new");
  const [priority, setPriority] = useState<
    "all" | "with-screenshot" | "chat" | "support" | "high-signal"
  >("all");
  const [reports, setReports] = useState(initialReports);
  const [saveState, setSaveState] = useState<SaveState>(null);
  const { pushToast } = useToast();

  const filtered = useMemo(() => {
    let nextReports = reports;

    if (filter === "new") {
      nextReports = nextReports.filter((report) => report.status === "new");
    }
    if (filter === "resolved") {
      nextReports = nextReports.filter((report) => report.status === "resolved");
    }
    if (priority === "with-screenshot") {
      nextReports = nextReports.filter((report) => Boolean(report.screenshot_url));
    }
    if (priority === "chat") {
      nextReports = nextReports.filter((report) => report.page_path.includes("/chat"));
    }
    if (priority === "high-signal") {
      nextReports = nextReports.filter(
        (report) =>
          Boolean(report.screenshot_url) ||
          report.feature_context === "chat" ||
          report.message.length > 180,
      );
    }
    if (priority === "support") {
      nextReports = nextReports.filter((report) => report.report_kind === "support");
    }

    return nextReports;
  }, [filter, priority, reports]);

  async function updateStatus(id: string, status: "new" | "resolved") {
    setSaveState(null);
    try {
      await fetchJson<{ ok: true }>("/api/admin/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, status }),
      });

      setReports((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item)),
      );
      setSaveState({ type: "success", message: "Feedback updated." });
      pushToast({ tone: "success", message: "Feedback updated." });
    } catch (error) {
      setSaveState({
        type: "error",
        message: getFriendlyNetworkErrorMessage(error),
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {[
          { value: "new", label: "Unread" },
          { value: "resolved", label: "Resolved" },
          { value: "all", label: "All" },
        ].map((item) => {
          const active = filter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value as "all" | "new" | "resolved")}
              className={
                active
                  ? "rounded-full border border-cyan-400/25 bg-cyan-400/12 px-4 py-2 text-sm font-medium text-cyan-100 transition"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/72 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              }
            >
              {item.label}
            </button>
          );
        })}
        {[
          { value: "all", label: "All pages" },
          { value: "with-screenshot", label: "With screenshot" },
          { value: "chat", label: "Chat reports" },
          { value: "support", label: "Support" },
          { value: "high-signal", label: "High signal" },
        ].map((item) => {
          const active = priority === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                setPriority(
                  item.value as "all" | "with-screenshot" | "chat" | "support" | "high-signal",
                )
              }
              className={
                active
                  ? "rounded-full border border-fuchsia-400/25 bg-fuchsia-400/12 px-4 py-2 text-sm font-medium text-fuchsia-100 transition"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/72 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {saveState ? (
        <InlineBanner tone={saveState.type === "success" ? "success" : "error"}>
          {saveState.message}
        </InlineBanner>
      ) : null}

      <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6">
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-sm text-white/60">No feedback items.</div>
          ) : (
            filtered.map((report) => (
              <div
                key={report.id}
                className="rounded-[24px] border border-white/10 bg-black/20 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                      {new Date(report.created_at).toLocaleString()}
                    </div>
                    <div className="mt-2 text-sm text-white/70">{report.page_path}</div>
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.16em] text-white/45">
                      <span
                        className={
                          report.report_kind === "support"
                            ? "rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-1 text-amber-100"
                            : "rounded-full border border-white/10 bg-white/5 px-2 py-1"
                        }
                      >
                        {report.report_kind}
                      </span>
                      {report.current_plan ? (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1">
                          {report.current_plan}
                        </span>
                      ) : null}
                      {report.feature_context ? (
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-cyan-100">
                          {report.feature_context}
                        </span>
                      ) : null}
                      {typeof report.token_balance === "number" ? (
                        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-emerald-100">
                          {report.token_balance} tokens
                        </span>
                      ) : null}
                    </div>
                    {report.subject ? (
                      <div className="mt-3 text-sm font-medium text-white">{report.subject}</div>
                    ) : null}
                    {report.reporter_email ? (
                      <div className="mt-2 text-xs text-white/50">{report.reporter_email}</div>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    {report.status === "new" ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(report.id, "resolved")}
                        className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-100"
                      >
                        Mark resolved
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateStatus(report.id, "new")}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-7 text-white/80">{report.message}</p>
                {report.screenshot_url ? (
                  <a
                    href={report.screenshot_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70 transition hover:border-white/20 hover:bg-white/10"
                  >
                    View screenshot
                  </a>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
