import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

function previewText(input: string, maxChars: number) {
  const normalized = input.trim().replace(/\s+/g, " ");
  if (normalized.length <= maxChars) return normalized;
  return `${normalized.slice(0, maxChars).trimEnd()}...`;
}

type Props = {
  title: string;
  badgeLabel: string;
  primaryImageUrl: string | null;
  summaryText: string;
  scenarioText: string;
  visibilityLabel: string;
  identitySummary: string[];
  chatHref: string;
  imageStudioHref: string;
  openCommunityHref?: string | null;
  backHref?: string | null;
  backLabel?: string;
  topAction?: ReactNode;
  emptyAvatarLabel?: string;
  accentBadge?: ReactNode;
};

function ShortcutLink({
  href,
  label,
  tone = "default",
}: {
  href: string;
  label: string;
  tone?: "default" | "primary" | "accent";
}) {
  const className =
    tone === "primary"
      ? "flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:opacity-90"
      : tone === "accent"
        ? "flex items-center justify-center rounded-full border border-cyan-400/25 bg-cyan-400/10 px-5 py-2.5 text-sm text-cyan-100 transition hover:bg-cyan-400/15"
        : "flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm text-white/86 transition hover:border-white/20 hover:bg-white/10";

  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export default function CustomCharacterDetailShell({
  title,
  badgeLabel,
  primaryImageUrl,
  summaryText,
  scenarioText,
  visibilityLabel,
  identitySummary,
  chatHref,
  imageStudioHref,
  backHref,
  backLabel = "Back",
  topAction,
  emptyAvatarLabel = "No avatar saved yet",
  accentBadge,
}: Props) {
  const compactIdentity = identitySummary.slice(0, 4);
  const shouldShowShellStatus = !topAction;

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <section className="space-y-6">
          <header className="space-y-3">
            <div className="inline-flex rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-fuchsia-200">
              {badgeLabel}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{title}</h1>
          </header>

          <section className="flex flex-col gap-8 md:flex-row md:items-start">
            <div
              className="flex justify-center rounded-[24px] border border-white/10 bg-white/[0.025] p-4 shadow-[0_22px_80px_rgba(0,0,0,0.24)] md:flex-none md:justify-center"
              style={{ width: "390px", maxWidth: "100%" }}
            >
              <div style={{ width: "340px", maxWidth: "100%" }}>
                {primaryImageUrl ? (
                  <Image
                    src={primaryImageUrl}
                    alt={title}
                    width={340}
                    height={510}
                    unoptimized
                    className="block rounded-[20px] object-contain shadow-[0_16px_46px_rgba(0,0,0,0.24)]"
                    style={{
                      width: "340px",
                      maxWidth: "100%",
                      height: "auto",
                      maxHeight: "510px",
                    }}
                  />
                ) : (
                  <div className="flex min-h-[500px] w-full items-center justify-center rounded-[20px] border border-dashed border-white/10 bg-white/[0.02] text-sm text-white/52">
                    {emptyAvatarLabel}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 rounded-[18px] border border-white/10 bg-[#0b1020]/88 p-4 shadow-[0_22px_76px_rgba(0,0,0,0.2)] md:min-h-[510px]">
              <div className="flex h-full flex-col gap-3.5">
                {shouldShowShellStatus || accentBadge ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {shouldShowShellStatus ? (
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/68">
                        {visibilityLabel}
                      </span>
                    ) : null}
                    {accentBadge}
                  </div>
                ) : null}

                {topAction ? <div className="space-y-2.5">{topAction}</div> : null}

                <div className="rounded-[16px] border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                    Shortcuts
                  </div>
                  <div className="mt-2.5 flex flex-col gap-2">
                    <ShortcutLink href={chatHref} label="Start Chat" tone="primary" />
                    <ShortcutLink href={imageStudioHref} label="Image Studio" />
                    {backHref ? <ShortcutLink href={backHref} label={backLabel} /> : null}
                  </div>
                </div>

                {compactIdentity.length > 0 ? (
                  <div className="mt-auto flex flex-wrap gap-2">
                    {compactIdentity.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/74"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
              <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">Character</div>
              <p className="mt-3 text-sm leading-7 text-white/74">
                {previewText(summaryText, 220)}
              </p>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
              <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">Scene</div>
              <p className="mt-3 text-sm leading-7 text-white/74">
                {previewText(scenarioText, 220)}
              </p>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
