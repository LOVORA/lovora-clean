"use client";

type InlineBannerProps = {
  tone: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
};

const TONE_CLASS_MAP = {
  error: "border-rose-400/30 bg-rose-400/10 text-rose-100",
  success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
  info: "border-cyan-400/25 bg-cyan-400/10 text-cyan-100",
} as const;

export default function InlineBanner({
  tone,
  children,
  className = "",
}: InlineBannerProps) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm ${TONE_CLASS_MAP[tone]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
