import Link from "next/link";
import { notFound } from "next/navigation";
import {
  POLICIES_LAST_UPDATED_LABEL,
  POLICY_DEFINITIONS,
  getPolicyBySlug,
} from "@/lib/policies";

export function generateStaticParams() {
  return POLICY_DEFINITIONS.map((policy) => ({ slug: policy.slug }));
}

export default async function PolicyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = getPolicyBySlug(slug);

  if (!policy) {
    notFound();
  }

  const morePolicies = POLICY_DEFINITIONS.filter((item) => item.slug !== policy.slug).slice(0, 4);

  return (
    <div className="space-y-8">
      <section className="rounded-[34px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-8 shadow-[0_24px_90px_rgba(0,0,0,0.28)] md:p-10">
        <Link
          href="/policies"
          className="text-sm text-white/58 transition hover:text-white"
        >
          ← Back to policies
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/60">
            {policy.category}
          </span>
          <span className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-rose-100">
            {policy.severityLabel}
          </span>
        </div>

        <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
          {policy.title}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-white/66 md:text-base">
          {policy.summary}
        </p>
        <div className="mt-4 text-xs uppercase tracking-[0.18em] text-white/42">
          Last updated {POLICIES_LAST_UPDATED_LABEL}
        </div>
      </section>

      <section className="rounded-[30px] border border-white/10 bg-black/20 p-6 md:p-8">
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
          Full policy
        </div>
        <div className="mt-5 space-y-5">
          {policy.content.map((paragraph, index) => (
            <p key={`${policy.slug}-${index}`} className="text-sm leading-8 text-white/76 md:text-[0.98rem]">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6 md:p-8">
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
          More policies
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {morePolicies.map((item) => (
            <Link
              key={item.slug}
              href={`/policies/${item.slug}`}
              className="rounded-[24px] border border-white/10 bg-black/20 p-4 transition hover:border-white/20 hover:bg-white/[0.04]"
            >
              <div className="text-xs uppercase tracking-[0.18em] text-white/42">
                {item.category}
              </div>
              <div className="mt-3 text-lg font-semibold text-white">
                {item.title}
              </div>
              <div className="mt-2 text-sm leading-6 text-white/58">
                {item.summary}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
