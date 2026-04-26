"use client";

import Link from "next/link";
import { useEffect } from "react";
import { logger } from "@/lib/logger";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("APP_ROUTE_ERROR_BOUNDARY", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050816] px-6 text-white">
      <div className="w-full max-w-2xl rounded-[36px] border border-white/10 bg-white/[0.04] p-8 text-center shadow-[0_24px_90px_rgba(0,0,0,0.28)]">
        <div className="text-[11px] uppercase tracking-[0.24em] text-fuchsia-200/75">
          Something went wrong
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
          This page hit an unexpected issue.
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/65">
          Nothing is lost. Try the page again, or move back to a stable area of Lovora.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
          >
            Back home
          </Link>
          <Link
            href="/community"
            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
          >
            Open community
          </Link>
        </div>
      </div>
    </main>
  );
}
