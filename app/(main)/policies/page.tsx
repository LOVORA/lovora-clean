import Link from "next/link";
import { POLICIES_LAST_UPDATED_LABEL, POLICY_DEFINITIONS } from "@/lib/policies";

export default function PoliciesPage() {
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[34px] border border-white/10 bg-[linear-gradient(135deg,rgba(244,114,182,0.12),rgba(255,255,255,0.04),rgba(34,211,238,0.08))] p-8 shadow-[0_24px_100px_rgba(0,0,0,0.34)] md:p-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(244,114,182,0.16),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.12),transparent_24%)]" />
        <div className="relative max-w-3xl">
          <div className="text-[11px] uppercase tracking-[0.22em] text-fuchsia-100/80">
            Policies
          </div>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Adult content rules, clearly stated.
          </h1>
          <p className="mt-4 text-sm leading-7 text-white/68 md:text-base">
            These policies define what Lovora allows, blocks, and expects from
            adult creator content across chat, public sharing, and image generation.
          </p>
          <div className="mt-4 text-xs uppercase tracking-[0.18em] text-white/42">
            Last updated {POLICIES_LAST_UPDATED_LABEL}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {POLICY_DEFINITIONS.map((policy) => (
          <Link
            key={policy.slug}
            href={`/policies/${policy.slug}`}
            className="group rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-6 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/60">
                {policy.category}
              </span>
              <span className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-rose-100">
                {policy.severityLabel}
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white transition group-hover:text-fuchsia-100">
              {policy.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/64">
              {policy.summary}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
