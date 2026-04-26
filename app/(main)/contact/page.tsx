import Link from "next/link";
import ContactSupportForm from "@/components/legal/contact-support-form";
import LegalPageShell, { LegalPageSection } from "@/components/legal/legal-page-shell";

export default function ContactPage() {
  return (
    <LegalPageShell
      eyebrow="Contact"
      title="Support is available through the in-product request flow."
      intro="Lovora is still in beta, so support is reviewed manually. This page is the correct public contact point for account issues, access questions, token concerns, and technical problems when the issue is not best handled by the in-product report flow."
      aside={
        <>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Best use</div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-white/62">
              <p>Account and access questions.</p>
              <p>Token and generation issues.</p>
              <p>Technical problems that need manual review.</p>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Use report instead when</div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-white/62">
              <p>You need to flag a community character.</p>
              <p>You are reporting a policy or moderation issue tied to content itself.</p>
            </div>
            <Link href="/policies" className="mt-4 inline-flex text-sm text-cyan-100 transition hover:text-white">
              Review policies
            </Link>
          </div>
        </>
      }
    >
      <ContactSupportForm />

      <LegalPageSection title="What to include">
        <p>
          The most useful support requests say what page you were on, what you expected to happen, what happened
          instead, and whether the issue involved access, billing, tokens, or generated content.
        </p>
        <p>
          If you are signed in, support review can also use your account context to speed up troubleshooting. If
          you are not signed in, include a reply email so the issue can be followed up manually later.
        </p>
      </LegalPageSection>
    </LegalPageShell>
  );
}
