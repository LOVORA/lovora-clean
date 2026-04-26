"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type ChatFirstHeroItem = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  detailHref: string;
  chatHref: string;
};

type Props = {
  items: ChatFirstHeroItem[];
  professionalCount: number;
  communityCount: number;
};

const ROTATION_INTERVAL_MS = 5600;

function buildFallbackLabel(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ChatFirstHero({
  items,
  professionalCount,
  communityCount,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotationSeed, setRotationSeed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasItems = items.length > 0;
  const normalizedActiveIndex = hasItems ? activeIndex % items.length : 0;
  const activeItem = hasItems ? items[normalizedActiveIndex] ?? items[0] : null;

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (items.length < 2) return;

    intervalRef.current = setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, ROTATION_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [items.length, rotationSeed]);

  const handleSelect = (index: number) => {
    setActiveIndex(index);
    setRotationSeed((current) => current + 1);
  };
  const primaryName = activeItem?.name ?? "your first character";
  const primaryChatHref = activeItem?.chatHref ?? "/characters";
  const primaryDetailHref = activeItem?.detailHref ?? "/characters";

  const handlePrevious = () => {
    if (!hasItems) return;
    handleSelect((normalizedActiveIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (!hasItems) return;
    handleSelect((normalizedActiveIndex + 1) % items.length);
  };

  return (
    <section className="relative overflow-hidden rounded-[34px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(236,72,153,0.16),transparent_22%),radial-gradient(circle_at_78%_18%,rgba(59,130,246,0.14),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-6 shadow-[0_28px_100px_rgba(0,0,0,0.3)] md:p-8">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.02),transparent_45%)]" />
      <div className="relative grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.95fr)] lg:items-center">
        <div className="max-w-2xl">
          <div className="text-[11px] uppercase tracking-[0.22em] text-pink-100/72">
            Chat first
          </div>
          <h1 className="mt-5 max-w-3xl text-[2.8rem] font-semibold leading-[0.96] tracking-tight text-white md:text-[4.8rem]">
            Open one character and feel the scene immediately.
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/60 md:text-base md:leading-8">
            Lovora works best when you start fast. Pick a strong character, open the page, and let the first line do the work.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={primaryChatHref}
              className="rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90"
            >
              Start with {primaryName}
            </Link>
            <Link
              href={primaryDetailHref}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              Open character page
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em] text-white/45">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
              {professionalCount} professional cards
            </span>
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-cyan-100">
              {communityCount} community cards
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/create-character"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              Create character
            </Link>
            <Link
              href="/my-characters"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              My characters
            </Link>
            <Link
              href="/photo-studio"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              Photo Studio
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] backdrop-blur">
            <div className="relative h-[520px]">
              {items.map((item, index) => {
                const isActive = index === normalizedActiveIndex;

                return item.imageUrl ? (
                  <Image
                    key={item.id}
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized
                    className={`object-cover object-top transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "scale-100 opacity-100 blur-0"
                        : "scale-[1.04] opacity-0 blur-[3px]"
                    }`}
                    sizes="(max-width: 1024px) 100vw, 42vw"
                  />
                ) : (
                  <div
                    key={item.id}
                    className={`absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_top,rgba(244,114,182,0.28),transparent_35%),radial-gradient(circle_at_bottom,rgba(59,130,246,0.2),transparent_30%),linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "scale-100 opacity-100 blur-0"
                        : "scale-[1.04] opacity-0 blur-[3px]"
                    }`}
                  >
                    <div className="flex h-28 w-28 items-center justify-center rounded-[30px] border border-white/10 bg-white/5 text-3xl font-semibold text-white/84">
                      {buildFallbackLabel(item.name)}
                    </div>
                  </div>
                );
              })}

              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={handlePrevious}
                    aria-label="Previous character"
                    className="absolute left-5 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/35 text-white transition hover:border-white/24 hover:bg-black/55"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next character"
                    className="absolute right-5 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/35 text-white transition hover:border-white/24 hover:bg-black/55"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>

            <div className="border-t border-white/10 px-5 py-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-white/42">
                Professional
              </div>
              <div className="mt-2 text-[2rem] font-semibold leading-none tracking-tight text-white">
                {primaryName}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
