"use client";

import { useState } from "react";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { getFriendlyNetworkErrorMessage } from "@/lib/api-client";

type SaveState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

const TOPIC_OPTIONS = [
  { value: "account", label: "Account" },
  { value: "billing_access", label: "Billing or access" },
  { value: "token_issue", label: "Token issue" },
  { value: "content_report_follow_up", label: "Content or report follow-up" },
  { value: "technical_issue", label: "Technical issue" },
  { value: "other", label: "Other" },
] as const;

export default function ContactSupportForm() {
  const [topic, setTopic] = useState<(typeof TOPIC_OPTIONS)[number]["value"]>("account");
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>(null);
  const { pushToast } = useToast();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setSaveState(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          topic,
          subject,
          email,
          message,
          pagePath: typeof window !== "undefined" ? window.location.pathname : "/contact",
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Could not send your message.");
      }

      setSubject("");
      setEmail("");
      setMessage("");
      setTopic("account");
      const successMessage = "Your message is in. We review support requests manually during beta.";
      setSaveState({ type: "success", message: successMessage });
      pushToast({ tone: "success", message: successMessage });
    } catch (error) {
      setSaveState({
        type: "error",
        message: getFriendlyNetworkErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
      <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Support form</div>
      <h2 className="mt-3 text-2xl font-semibold text-white">Send a support request</h2>
      <p className="mt-3 text-sm leading-7 text-white/62">
        We review support requests manually during beta. For urgent moderation issues, use the in-product
        report flow on the character itself.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm text-white/68">
          Topic
          <select
            value={topic}
            onChange={(event) => setTopic(event.target.value as (typeof TOPIC_OPTIONS)[number]["value"])}
            className="mt-2 w-full rounded-[16px] border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
          >
            {TOPIC_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm text-white/68">
          Reply email (optional)
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full rounded-[16px] border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
          />
        </label>
      </div>

      <label className="mt-4 block text-sm text-white/68">
        Subject
        <input
          type="text"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Short summary"
          className="mt-2 w-full rounded-[16px] border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
        />
      </label>

      <label className="mt-4 block text-sm text-white/68">
        Message
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={6}
          placeholder="Tell us what happened, what you expected, and what page or feature you were using."
          className="mt-2 w-full rounded-[18px] border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
        />
      </label>

      {saveState ? (
        <div className="mt-4">
          <InlineBanner tone={saveState.type === "success" ? "success" : "error"}>
            {saveState.message}
          </InlineBanner>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs leading-6 text-white/45">
          Include any useful details like the page you were on, what plan you are using, and whether the issue
          involved tokens or access.
        </p>
        <button
          type="submit"
          disabled={saving || message.trim().length < 10}
          className="rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Sending..." : "Send request"}
        </button>
      </div>
    </form>
  );
}
