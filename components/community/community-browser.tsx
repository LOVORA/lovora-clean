"use client";

import { useMemo, useState } from "react";
import CharacterListGrid from "@/components/characters/character-list-grid";
import type { CharacterListCardView } from "@/lib/character-builder/list-item-mappers";

type CommunityBrowserProps = {
  items: CharacterListCardView[];
};

type SortValue = "trending" | "newest" | "rising" | "favorites";

const SORTS: Array<{ value: SortValue; label: string }> = [
  { value: "trending", label: "Trending" },
  { value: "newest", label: "Newest" },
  { value: "rising", label: "Rising" },
  { value: "favorites", label: "Favorites" },
];

function getTimeValue(value?: string | null) {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export default function CommunityBrowser({ items }: CommunityBrowserProps) {
  const [activeSort, setActiveSort] = useState<SortValue>("trending");

  const favoritedCount = useMemo(
    () => items.filter((item) => item.initialFavorited).length,
    [items],
  );

  const visibleItems = useMemo(() => {
    if (activeSort === "favorites") {
      return items.filter((item) => item.initialFavorited);
    }

    const cloned = [...items];

    if (activeSort === "newest") {
      cloned.sort((left, right) => getTimeValue(right.updatedAt) - getTimeValue(left.updatedAt));
      return cloned;
    }

    if (activeSort === "rising") {
      cloned.sort((left, right) => {
        const leftScore = (left.favoriteCount ?? 0) * 4 + (left.likeCount ?? 0) * 3;
        const rightScore = (right.favoriteCount ?? 0) * 4 + (right.likeCount ?? 0) * 3;
        if (rightScore !== leftScore) return rightScore - leftScore;
        return getTimeValue(right.updatedAt) - getTimeValue(left.updatedAt);
      });
      return cloned;
    }

    cloned.sort((left, right) => {
      const leftScore = left.popularityScore ?? 0;
      const rightScore = right.popularityScore ?? 0;
      if (rightScore !== leftScore) return rightScore - leftScore;
      return getTimeValue(right.updatedAt) - getTimeValue(left.updatedAt);
    });
    return cloned;
  }, [activeSort, items]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        {SORTS.map((sort) => {
          const active = sort.value === activeSort;
          const count =
            sort.value === "favorites"
              ? favoritedCount
              : sort.value === "newest"
                ? items.length
                : sort.value === "rising"
                  ? items.filter((item) => (item.favoriteCount ?? 0) + (item.likeCount ?? 0) > 0)
                      .length
                  : items.length;

          return (
            <button
              key={sort.value}
              type="button"
              onClick={() => setActiveSort(sort.value)}
              className={
                active
                  ? "rounded-full border border-cyan-300/35 bg-cyan-400/12 px-4 py-2 text-sm font-medium text-cyan-100 transition"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              }
            >
              {sort.label} ({count})
            </button>
          );
        })}
      </div>

      <CharacterListGrid
        items={visibleItems}
        emptyTitle={
          activeSort === "favorites"
            ? "No favorite community characters yet"
            : "No community characters in this view"
        }
        emptyDescription={
          activeSort === "favorites"
            ? "Favorite a public card and it will appear here."
            : "Try a different sort to surface more public characters."
        }
        ctaLabel="Open Card"
        hrefBase="/community"
      />
    </div>
  );
}
