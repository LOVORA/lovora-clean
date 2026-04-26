import AdminNav from "@/components/admin/admin-nav";
import { requireAdminPageAccess } from "@/lib/admin-auth";
import { getSystemChecks } from "@/lib/admin-system";

export default async function AdminSystemPage() {
  await requireAdminPageAccess();
  const checks = await getSystemChecks();

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <AdminNav />
        <section className="mt-6 rounded-[34px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
            System
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Launch health snapshot
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
            Quick environment and infrastructure checks for beta launch readiness. No secrets are shown here.
          </p>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {checks.map((check) => (
            <article
              key={check.id}
              className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold text-white">{check.label}</div>
                <span
                  className={
                    check.status === "ok"
                      ? "rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-100"
                      : check.status === "missing"
                        ? "rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs text-rose-100"
                        : "rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs text-amber-100"
                  }
                >
                  {check.status}
                </span>
              </div>
              <p className="mt-3 text-sm leading-7 text-white/65">{check.detail}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
