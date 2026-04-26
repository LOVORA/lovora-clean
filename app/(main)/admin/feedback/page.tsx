import AdminNav from "@/components/admin/admin-nav";
import FeedbackAdminPanel from "@/components/admin/feedback-admin-panel";
import { requireAdminPageAccess } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";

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

export default async function AdminFeedbackPage() {
  await requireAdminPageAccess();
  const admin = createAdminClient();

  const { data } = await admin
    .from("feedback_reports")
    .select(
      "id, user_id, page_path, message, screenshot_url, current_plan, feature_context, user_agent, token_balance, report_kind, subject, reporter_email, status, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(120);

  const reports = ((data ?? []) as unknown) as FeedbackRow[];

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <AdminNav />
        <section className="mt-6 rounded-[34px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
            Feedback and support
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Beta inbox
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
            Review product feedback, support requests, and token or access issues from one place.
          </p>
        </section>

        <section className="mt-8">
          <FeedbackAdminPanel initialReports={reports} />
        </section>
      </div>
    </main>
  );
}
