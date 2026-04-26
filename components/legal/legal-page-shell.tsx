import type { ReactNode } from "react";

type LegalPageShellProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
  aside?: ReactNode;
};

export function LegalPageSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-white/68">{children}</div>
    </section>
  );
}

export default function LegalPageShell({
  eyebrow,
  title,
  intro,
  children,
  aside,
}: LegalPageShellProps) {
  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <section className="rounded-[34px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
          <div className="text-[11px] uppercase tracking-[0.22em] text-white/38">{eyebrow}</div>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/64 md:text-base">
            {intro}
          </p>
        </section>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">{children}</div>
          {aside ? <aside className="space-y-6">{aside}</aside> : null}
        </div>
      </div>
    </main>
  );
}
