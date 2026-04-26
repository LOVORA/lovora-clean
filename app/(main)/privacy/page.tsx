import Link from "next/link";
import LegalPageShell, { LegalPageSection } from "@/components/legal/legal-page-shell";

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="Privacy"
      title="A practical privacy standard for a product still in beta."
      intro="Lovora is built to collect only the information needed to run accounts, deliver product features, review support requests, and keep the platform safer for adults-only use. This page is written in brand-only form today and can be updated with UK company details later."
      aside={
        <>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">What we keep</div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-white/62">
              <p>Account identity and session data.</p>
              <p>Character data, chat state, token activity, and moderation reports.</p>
              <p>Support and feedback details that help us review issues during beta.</p>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Related pages</div>
            <div className="mt-4 flex flex-col gap-3 text-sm text-white/70">
              <Link href="/terms" className="transition hover:text-white">
                Terms of use
              </Link>
              <Link href="/billing" className="transition hover:text-white">
                Billing and access
              </Link>
              <Link href="/contact" className="transition hover:text-white">
                Contact support
              </Link>
            </div>
          </div>
        </>
      }
    >
      <LegalPageSection title="Information we process">
        <p>
          Lovora may process account identifiers, authentication details, character records, generated text,
          generated images, token balances, billing-access metadata, moderation records, feedback, and support
          submissions.
        </p>
        <p>
          If you contact support, we may also process the message itself, the page you were on, your current
          plan, the browser user agent, optional screenshots, and any optional reply email you provide.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Why we use that information">
        <p>We use personal data to run accounts, deliver product features, enforce content rules, review abuse, and respond to support issues.</p>
        <p>We also use limited operational data to understand product usage, investigate failures, and improve platform reliability during beta.</p>
      </LegalPageSection>

      <LegalPageSection title="Vendors and infrastructure">
        <p>Lovora currently relies on third-party infrastructure for hosting, database and authentication, AI generation, analytics logging, and image generation services.</p>
        <p>
          In practical terms, this includes categories such as hosting and deployment, database and auth,
          model providers, and storage. Email delivery and payment providers may be added later as the public
          release expands.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Cookies, sessions, and retention">
        <p>
          Lovora uses cookies and session mechanisms to keep you signed in and maintain
          account state. Some operational records may be retained for security, moderation, fraud prevention,
          troubleshooting, and legal purposes.
        </p>
        <p>
          We keep information for as long as it is reasonably needed to operate the service, review reports,
          resolve disputes, or meet legal and operational obligations.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Your choices">
        <p>You can stop using the service at any time. You can also contact Lovora through the support form if you need help with account questions, moderation concerns, or data-related requests.</p>
        <p>
          Because Lovora is still in beta, some requests may require manual review rather than instant
          automation.
        </p>
      </LegalPageSection>
    </LegalPageShell>
  );
}
