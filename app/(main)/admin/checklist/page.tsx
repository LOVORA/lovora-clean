import AdminNav from "@/components/admin/admin-nav";
import { requireAdminPageAccess } from "@/lib/admin-auth";

const SMOKE_STEPS = [
  "Login",
  "Logout",
  "Create character",
  "Public publish",
  "Community browse",
  "Chat send",
  "Photo reroll",
  "Token update",
  "Feedback send",
  "Report submit",
  "Admin intervention",
] as const;

export default async function AdminChecklistPage() {
  await requireAdminPageAccess();

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <AdminNav />
        <section className="mt-6 rounded-[34px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
            Checklist
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Beta launch smoke list
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
            Run this list before public beta pushes and right after deploys. The goal is a fast manual confidence pass, not a deep QA session.
          </p>
        </section>

        <section className="mt-8 rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
          <div className="grid gap-3">
            {SMOKE_STEPS.map((step, index) => (
              <div
                key={step}
                className="flex items-center gap-4 rounded-[22px] border border-white/10 bg-black/20 px-4 py-4"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs text-white/72">
                  {index + 1}
                </div>
                <div className="text-sm text-white/82">{step}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
