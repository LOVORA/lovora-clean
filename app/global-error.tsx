"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-[#050816] text-white">
        <main className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-2xl rounded-[36px] border border-white/10 bg-white/[0.04] p-8 text-center shadow-[0_24px_90px_rgba(0,0,0,0.28)]">
            <div className="text-[11px] uppercase tracking-[0.24em] text-cyan-200/75">
              Global fallback
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              Lovora could not finish loading this screen.
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/65">
              Try again once. If the problem keeps happening, head back to the safer surfaces and
              send feedback from inside the product.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => reset()}
                className="rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90"
              >
                Reload
              </button>
              <Link
                href="/"
                className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
              >
                Back home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
