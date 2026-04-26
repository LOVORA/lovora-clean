import type { ReactNode } from "react";
import Footer from "@/components/landing/footer";
import AppSidebar from "@/components/navigation/app-sidebar";
import AppTopbar from "@/components/navigation/app-topbar";
import FeedbackWidget from "@/components/feedback/feedback-widget";

type AppShellProps = {
  children: ReactNode;
  focusMode?: boolean;
};

export default function AppShell({
  children,
  focusMode = false,
}: AppShellProps) {
  if (focusMode) {
    return (
      <div className="min-h-screen bg-[#050816] text-white">
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(244,114,182,0.14),transparent_24%),radial-gradient(circle_at_80%_16%,rgba(34,211,238,0.12),transparent_20%)]" />
        <AppTopbar focusMode />
        <div className="relative mx-auto max-w-[1600px] px-4 py-6 md:px-6">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(244,114,182,0.14),transparent_24%),radial-gradient(circle_at_80%_16%,rgba(34,211,238,0.12),transparent_20%)]" />
      <div className="relative z-0 flex min-h-screen flex-col">
        <AppTopbar />
        <div className="relative z-0 mx-auto flex w-full max-w-[1600px] flex-1 overflow-visible">
          <AppSidebar />
          <main className="relative z-0 min-w-0 flex-1 px-4 py-6 md:px-6">{children}</main>
        </div>
        <Footer />
      </div>
      <FeedbackWidget />
    </div>
  );
}
