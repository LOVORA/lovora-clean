import Link from "next/link";
import PlanCard from "@/components/monetization/plan-card";
import TokenPackCard from "@/components/monetization/token-pack-card";
import { buildMonetizationSnapshot } from "@/lib/monetization";
import { getMonetizationValuePillars } from "@/lib/monetization-copy";

export default function PricingPage() {
  const monetization = buildMonetizationSnapshot({
    usage: {
      characterCount: 0,
      conversationCount: 0,
      publicCharacterCount: 0,
      rerollsThisMonth: 0,
      messagesThisMonth: 0,
    },
  });

  const valuePillars = getMonetizationValuePillars();

  return (
    <main className="min-h-screen bg-[#050816] px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <section className="mx-auto max-w-4xl text-center">
          <div className="inline-flex rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-fuchsia-200">
            Plans
          </div>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
            Clear access plans for a more serious Lovora experience
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 md:text-base">
            Lovora&apos;s plans are already visible publicly, but direct self-serve checkout is not the focus
            of this beta phase yet. This page shows the intended access structure, monthly token room, and how
            the product is being positioned before wider launch.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs uppercase tracking-[0.18em] text-white/45">
            {valuePillars.map((pillar) => (
              <span
                key={pillar.title}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-2"
              >
                {pillar.title}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/billing"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              How billing and access work
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              Contact support
            </Link>
          </div>
        </section>

        <section className="mt-10 grid gap-6 xl:grid-cols-3">
          {monetization.availablePlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              isCurrent={false}
              ctaHref="/billing"
              ctaLabel="Read billing details"
              billingNote="Public pricing is live, but direct checkout is intentionally limited while access and payment operations are finalized."
            />
          ))}
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">
              Free
            </div>
            <p className="mt-3 text-sm leading-7 text-white/62">
              Best for trying Lovora, browsing selected characters, and understanding the product before moving into deeper access.
            </p>
          </div>
          <div className="rounded-[28px] border border-fuchsia-400/20 bg-fuchsia-400/10 p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-fuchsia-100/80">
              Plus
            </div>
            <p className="mt-3 text-sm leading-7 text-white/68">
              Best for regular users who want full chat access, custom character creation, and enough monthly token room to explore comfortably.
            </p>
          </div>
          <div className="rounded-[28px] border border-cyan-400/20 bg-cyan-400/10 p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-cyan-100/80">
              Pro
            </div>
            <p className="mt-3 text-sm leading-7 text-white/68">
              Best for heavy users who want deeper roleplay sessions, more creation room, and the strongest monthly token allowance.
            </p>
          </div>
        </section>

        <section className="mt-14">
          <div className="mx-auto max-w-3xl text-center">
            <div className="text-[11px] uppercase tracking-[0.22em] text-cyan-200/78">
              Token packs
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-4xl">
              Token packs stay secondary for now
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-white/58">
              Lovora is being positioned around simple monthly access first. Token packs remain visible only as a
              future extension, not as the primary public billing model.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {monetization.tokenPacks.map((pack) => (
              <TokenPackCard key={pack.id} pack={pack} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
