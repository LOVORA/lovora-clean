import Link from "next/link";
import LegalPageShell, { LegalPageSection } from "@/components/legal/legal-page-shell";

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrow="Terms"
      title="Lovora is an adults-only beta product with moderated access."
      intro="These terms describe the basic operating rules for using Lovora before full company and payment infrastructure is finalized. They are written to be clear, product-aware, and easy to update once the UK entity is live."
      aside={
        <>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Core rule</div>
            <p className="mt-4 text-sm leading-7 text-white/62">
              Lovora is strictly for adults. Anything involving minors, age ambiguity, non-consent, illegal
              exploitation, or prohibited content can be removed or escalated without notice.
            </p>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Related pages</div>
            <div className="mt-4 flex flex-col gap-3 text-sm text-white/70">
              <Link href="/policies" className="transition hover:text-white">
                Content policies
              </Link>
              <Link href="/privacy" className="transition hover:text-white">
                Privacy
              </Link>
              <Link href="/contact" className="transition hover:text-white">
                Contact support
              </Link>
            </div>
          </div>
        </>
      }
    >
      <LegalPageSection title="Eligibility and account use">
        <p>
          You must be an adult to use Lovora. You are responsible for the accuracy of your account information,
          keeping your access secure, and complying with local law when you use the service.
        </p>
        <p>You may not use the product to harass, impersonate, exploit, or bypass moderation, rate limits, or access controls.</p>
      </LegalPageSection>

      <LegalPageSection title="Content and moderation">
        <p>
          Lovora may restrict, hide, remove, or review characters, messages, reports, images, or accounts when
          they appear to violate platform rules, safety requirements, or legal obligations.
        </p>
        <p>
          Community visibility is conditional. A character being visible today does not guarantee it will stay
          public if moderation or policy review changes that decision.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Beta nature of the service">
        <p>
          Lovora is still in beta. Features, access rules, token costs, generation quality, and account limits
          may change over time. AI outputs can be imperfect, inconsistent, or factually wrong.
        </p>
        <p>We aim to keep the product stable and immersive, but we do not promise uninterrupted availability or error-free generation.</p>
      </LegalPageSection>

      <LegalPageSection title="Access, subscriptions, and codes">
        <p>
          Some access may be granted through subscription codes, limited release programs, or external payment
          channels. Access can be suspended, expire, or change if the related subscription state changes or if
          abuse is detected.
        </p>
        <p>
          Codes are intended for the approved account flow they were issued for and may be revoked if used
          fraudulently or against platform rules.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Liability and updates">
        <p>
          To the maximum extent permitted by law, Lovora is provided on an as-available basis during beta. We
          may revise the service, these terms, or access rules as the product matures.
        </p>
        <p>
          If a serious issue affects billing, access, moderation, or safety, support requests and manual review
          are the primary resolution path until more formal company infrastructure is in place.
        </p>
      </LegalPageSection>
    </LegalPageShell>
  );
}
