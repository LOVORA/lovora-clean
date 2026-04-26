import Link from "next/link";
import LegalPageShell, { LegalPageSection } from "@/components/legal/legal-page-shell";

export default function AboutPage() {
  return (
    <LegalPageShell
      eyebrow="About"
      title="Lovora is building a more immersive adult roleplay product."
      intro="Lovora is focused on adult-only character chat, custom character creation, and image-driven expansion around stronger roleplay depth. The product is still in beta, but the goal is already clear: better scene design, better continuity, and a more intentional experience than generic companion apps."
      aside={
        <>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">What makes it different</div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-white/62">
              <p>Roleplay-first chat direction.</p>
              <p>Custom character creation with stronger scenario control.</p>
              <p>Community publishing that creators can manage directly.</p>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">Helpful links</div>
            <div className="mt-4 flex flex-col gap-3 text-sm text-white/70">
              <Link href="/pricing" className="transition hover:text-white">
                Plans
              </Link>
              <Link href="/policies" className="transition hover:text-white">
                Policies
              </Link>
              <Link href="/contact" className="transition hover:text-white">
                Contact
              </Link>
            </div>
          </div>
        </>
      }
    >
      <LegalPageSection title="Product direction">
        <p>
          Lovora is not trying to feel like a generic assistant with flirt layered on top. It is being built to
          feel more like a curated roleplay environment where tone, opening scene, relationship logic, and
          continuity matter.
        </p>
        <p>
          That is why the product puts unusual weight on opening design, scenario framing, emotional pressure,
          custom character controls, and image tools that support identity rather than replace it.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Adults-only and safety posture">
        <p>
          Lovora is designed for adults and uses explicit policy and moderation rules to limit unsafe or
          disallowed content. Community visibility, reporting, and content policies are part of the public
          product surface rather than hidden internal processes.
        </p>
        <p>
          The platform is still in beta, so safety, support, moderation, and trust tooling will continue to
          mature alongside the core product.
        </p>
      </LegalPageSection>

      <LegalPageSection title="Company readiness">
        <p>
          Lovora is being prepared to present more formally as a UK limited company once company setup is
          complete. Until then, public pages use a brand-first presentation without exposing personal identity in
          the public site.
        </p>
      </LegalPageSection>
    </LegalPageShell>
  );
}
