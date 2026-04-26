"use client";

import { useMemo, useState } from "react";
import CharacterListGrid from "@/components/characters/character-list-grid";
import type { CharacterListCardView } from "@/lib/character-builder/list-item-mappers";

type HomeCharacterBrowserProps = {
  items: CharacterListCardView[];
};

type FilterValue = "all" | "professional" | "community";

const FILTERS: Array<{
  value: FilterValue;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "professional", label: "Professional" },
  { value: "community", label: "Community" },
];

export default function HomeCharacterBrowser({
  items,
}: HomeCharacterBrowserProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.source === activeFilter);
  }, [activeFilter, items]);

  const counts = useMemo(
    () => ({
      all: items.length,
      professional: items.filter((item) => item.source === "professional").length,
      community: items.filter((item) => item.source === "community").length,
    }),
    [items],
  );
  const leadItem = filteredItems[0] ?? items[0] ?? null;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-3">
        {FILTERS.map((filter) => {
          const active = activeFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={
                active
                  ? "rounded-full border border-fuchsia-400/25 bg-fuchsia-400/12 px-4 py-2 text-sm font-medium text-fuchsia-100 transition"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/72 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              }
            >
              {filter.label} ({counts[filter.value]})
            </button>
          );
        })}
      </div>

      <CharacterListGrid
        items={filteredItems}
        emptyEyebrow="Fast entry"
        emptyTitle="Pick another lane and keep moving."
        emptyDescription="This view is empty right now. Switch the filter or jump straight into one strong character."
        ctaLabel="Open character"
        emptyPrimaryCta={
          leadItem
            ? {
                label: "Open a character",
                href: leadItem.detailHref,
              }
            : {
                label: "Browse community",
                href: "/community",
              }
        }
        emptySecondaryCta={{
          label: "Create your own",
          href: "/create-character",
        }}
      />
    </div>
  );
}
