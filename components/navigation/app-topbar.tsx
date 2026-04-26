"use client";

import AuthStatus from "@/components/auth/auth-status";
import LovoraLogo from "@/components/brand/lovora-logo";

type TopbarProps = {
  focusMode?: boolean;
};

export default function AppTopbar({ focusMode = false }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-[#050816]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-4 md:px-6">
        <LovoraLogo
          subtitle={focusMode ? "Focused workspace" : "Character chat that feels real"}
          priority
        />

        <div className="flex items-center gap-4">
          <div className="hidden text-xs uppercase tracking-[0.22em] text-white/34 md:block">
            Navigation lives in the left sidebar
          </div>
          <AuthStatus />
        </div>
      </div>
    </header>
  );
}
