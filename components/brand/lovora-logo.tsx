"use client";

import Image from "next/image";
import Link from "next/link";

type LovoraLogoProps = {
  href?: string;
  className?: string;
  imageClassName?: string;
  subtitle?: string | null;
  priority?: boolean;
};

export default function LovoraLogo({
  href = "/",
  className = "",
  imageClassName = "h-[64px] w-[228px]",
  subtitle = null,
  priority = false,
}: LovoraLogoProps) {
  const content = (
    <div className={["flex items-center gap-3", className].filter(Boolean).join(" ")}>
      <div
        className={[
          "relative shrink-0 overflow-hidden",
          imageClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <Image
          src="/lovora-logo-wide.png"
          alt="Lovora"
          fill
          priority={priority}
          sizes="228px"
          unoptimized
          className="object-contain object-left"
        />
      </div>
      {subtitle ? (
        <div className="hidden text-[11px] uppercase tracking-[0.22em] text-white/38 lg:block">
          {subtitle}
        </div>
      ) : null}
    </div>
  );

  return (
    <Link href={href} className="group inline-flex items-center">
      {content}
    </Link>
  );
}
