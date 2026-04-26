import AdminNav from "@/components/admin/admin-nav";
import ContentReportsPanel from "@/components/admin/content-reports-panel";
import { requireAdminPageAccess } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";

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

function toRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export default async function AdminReportsPage() {
  await requireAdminPageAccess();
  const admin = createAdminClient();

  const { data } = await admin
    .from("content_reports")
    .select(
      `
        id,
        status,
        reason,
        message,
        page_path,
        created_at,
        custom_character_id,
        custom_characters:custom_character_id (
          name,
          slug,
          payload
        )
      `,
    )
    .order("created_at", { ascending: false })
    .limit(120);

  const reports = ((data ?? []) as Array<Record<string, unknown>>).map((row) => {
    const character = toRecord(row.custom_characters);
    const payload = toRecord(character.payload);
    const adminVisibility = toRecord(payload.adminVisibility);

    return {
      id: String(row.id ?? ""),
      status: String(row.status ?? "new"),
      reason: String(row.reason ?? ""),
      message: typeof row.message === "string" ? row.message : null,
      page_path: String(row.page_path ?? "/"),
      created_at: String(row.created_at ?? ""),
      custom_character_id: String(row.custom_character_id ?? ""),
      character_name: String(character.name ?? "Character"),
      character_slug: String(character.slug ?? ""),
      public_share_id:
        typeof payload.publicShareId === "string" ? payload.publicShareId : null,
      visibility: typeof payload.visibility === "string" ? payload.visibility : null,
      community_listed:
        payload.visibility === "public" && adminVisibility.showInCommunityList !== false,
      chat_enabled: adminVisibility.chatEnabled !== false,
      admin_featured: payload.adminFeatured === true,
    } satisfies ReportRow;
  });

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <AdminNav />
        <section className="mt-6 rounded-[34px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
            Reports
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Moderation queue
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
            Review community content reports, open the linked character, and apply quick launch-day moderation actions in one place.
          </p>
        </section>

        <section className="mt-8">
          <ContentReportsPanel initialReports={reports} />
        </section>
      </div>
    </main>
  );
}
