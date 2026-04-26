import Link from "next/link";
import LovoraLogo from "@/components/brand/lovora-logo";

const productLinks = [
  { href: "/", label: "Home" },
  { href: "/characters", label: "Characters" },
  { href: "/community", label: "Community" },
  { href: "/create-character", label: "Create" },
  { href: "/my-characters", label: "My Characters" },
  { href: "/policies", label: "Policies" },
];

const trustLinks = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/billing", label: "Billing" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
  { href: "/policies", label: "Policies" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#08080e]">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-2xl">
            <LovoraLogo
              className="mb-4 gap-0"
              imageClassName="h-14 w-[190px]"
              subtitle="Character chat that feels more real"
            />

            <p className="text-sm leading-7 text-white/60 sm:text-base">
              An adults-only character platform focused on stronger roleplay,
              better scenario design, and a more polished path from discovery
              to chat.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/65">
                Adults only
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/65">
                Private chat
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/65">
                Character studio
              </span>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-white/40">
                Product
              </h3>

              <div className="flex flex-col gap-3">
                {productLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-sm text-white/65 transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-white/40">
                Start here
              </h3>

              <div className="flex flex-col gap-3">
                <Link
                  href="/create-character"
                  className="text-sm text-white/65 transition hover:text-white"
                >
                  Build a custom character
                </Link>
                <Link
                  href="/characters"
                  className="text-sm text-white/65 transition hover:text-white"
                >
                  Browse characters
                </Link>
                <Link
                  href="/community"
                  className="text-sm text-white/65 transition hover:text-white"
                >
                  Explore community creations
                </Link>
                <Link
                  href="/my-characters"
                  className="text-sm text-white/65 transition hover:text-white"
                >
                  Open your library
                </Link>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-white/40">
                Trust
              </h3>

              <div className="flex flex-col gap-3">
                {trustLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-sm text-white/65 transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Lovora. Adults-only beta product.</p>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <Link href="/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/billing" className="transition hover:text-white">
              Billing
            </Link>
            <Link href="/contact" className="transition hover:text-white">
              Contact
            </Link>
            <Link href="/policies" className="transition hover:text-white">
              Policies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
