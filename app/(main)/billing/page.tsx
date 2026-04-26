import Link from "next/link";
import LegalPageShell, { LegalPageSection } from "@/components/legal/legal-page-shell";
import {
  CREATE_CHARACTER_TOKEN_COST,
  CREATE_PREVIEW_REROLL_TOKEN_COST,
  IMAGE_STUDIO_GENERATE_TOKEN_COST,
  IMAGE_STUDIO_REROLL_TOKEN_COST,
} from "@/lib/token-costs";

export default function BillingPage() {
  return (
    <LegalPageShell
      eyebrow="Billing and access"
      title="Plans are visible now. Direct checkout will follow later."
      intro="Lovora is showing its plan structure publicly, but direct purchase flow is still intentionally limited while payment infrastructure is finalized for adults-only use. This page explains the current access model, token economics, and how support is handled when billing or access issues appear."
      aside={
        <>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Current access model</div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-white/62">
              <p>Plans are public.</p>
              <p>Checkout is not yet the primary public path.</p>
              <p>Access can still be handled through managed beta release and activation flows.</p>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Need help?</div>
            <div className="mt-4 flex flex-col gap-3 text-sm text-white/70">
              <Link href="/pricing" className="transition hover:text-white">
                View plans
              </Link>
              <Link href="/contact" className="transition hover:text-white">
                Contact support
              </Link>
              <Link href="/my-profile" className="transition hover:text-white">
                Open your account
              </Link>
            </div>
          </div>
        </>
      }
    >
      <LegalPageSection title="What plans mean today">
        <p>
          Pricing reflects the intended Lovora access structure, but public checkout is not yet the primary
          release path. Plan pages should be read as a product access preview rather than a promise of instant
          card-based self-serve purchasing.
        </p>
        <p>
          As the payment stack matures, plan activation and renewal details may become more direct, but the
          current site is deliberately conservative about promising public billing flow before that is live.
        </p>
      </LegalPageSection>

      <LegalPageSection title="How tokens work">
        <p>Lovora uses tokens for creation and image actions. Current platform costs are shown below so the product feels predictable instead of hidden.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-white/38">Character creation</div>
            <div className="mt-2 text-lg font-semibold text-white">{CREATE_CHARACTER_TOKEN_COST} tokens</div>
            <p className="mt-2 text-sm leading-6 text-white/60">Charged only after the character is saved successfully.</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-white/38">Preview refresh</div>
            <div className="mt-2 text-lg font-semibold text-white">{CREATE_PREVIEW_REROLL_TOKEN_COST} tokens</div>
            <p className="mt-2 text-sm leading-6 text-white/60">The first create preview is free. Later refreshes use tokens.</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-white/38">Studio generate</div>
            <div className="mt-2 text-lg font-semibold text-white">{IMAGE_STUDIO_GENERATE_TOKEN_COST} tokens</div>
            <p className="mt-2 text-sm leading-6 text-white/60">Charged for a new image generation in Photo Studio.</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-white/38">Studio reroll</div>
            <div className="mt-2 text-lg font-semibold text-white">{IMAGE_STUDIO_REROLL_TOKEN_COST} token</div>
            <p className="mt-2 text-sm leading-6 text-white/60">Used when you regenerate the same look rather than starting fresh.</p>
          </div>
        </div>
      </LegalPageSection>

      <LegalPageSection title="Refunds, cancellations, and access issues">
        <p>
          Because the final payment provider and direct checkout flow are not yet locked, Lovora does not make
          broad automated refund promises on the public site today. Billing and access issues are handled through
          manual review during beta.
        </p>
        <p>
          If access, redemption, or token charging feels incorrect, the correct path is to contact support so the
          issue can be reviewed directly against account and event history.
        </p>
      </LegalPageSection>
    </LegalPageShell>
  );
}
