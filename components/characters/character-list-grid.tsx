"use client";

import { useEffect, useState } from "react";
import CharacterListCard from "@/components/characters/character-list-card";
import type { CharacterListCardView } from "@/lib/character-builder/list-item-mappers";

type CharacterListGridProps = {
  items: CharacterListCardView[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyEyebrow?: string;
  ctaLabel?: string;
  hrefBase?: string;
  showAccountActions?: boolean;
  emptyPrimaryCta?: {
    label: string;
    href: string;
  };
  emptySecondaryCta?: {
    label: string;
    href: string;
  };
  collectionContext?: {
    activeCollectionId: string | null;
    collectionItemKeySet: Set<string>;
    onToggle: (item: CharacterListCardView) => void;
  };
};

export default function CharacterListGrid({
  items,
  emptyTitle = "No characters yet",
  emptyDescription = "Characters you create will appear here.",
  emptyEyebrow = "Empty state",
  ctaLabel = "Open",
  hrefBase,
  showAccountActions = false,
  emptyPrimaryCta,
  emptySecondaryCta,
  collectionContext,
}: CharacterListGridProps) {
  const [visibleItems, setVisibleItems] = useState(items);

  useEffect(() => {
    setVisibleItems(items);
  }, [items]);

  if (visibleItems.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.03] p-10 text-center">
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/42">
          {emptyEyebrow}
        </div>
        <h2 className="text-xl font-semibold text-white">{emptyTitle}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-white/60">
          {emptyDescription}
        </p>
        {emptyPrimaryCta || emptySecondaryCta ? (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {emptyPrimaryCta ? (
              <a
                href={emptyPrimaryCta.href}
                className="rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:opacity-90"
              >
                {emptyPrimaryCta.label}
              </a>
            ) : null}
            {emptySecondaryCta ? (
              <a
                href={emptySecondaryCta.href}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/80 transition hover:border-white/20 hover:bg-white/10"
              >
                {emptySecondaryCta.label}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {visibleItems.map((item) => (
        <CharacterListCard
          key={item.id}
          item={item}
          ctaLabel={ctaLabel}
          href={hrefBase ? `${hrefBase}/${item.slug}` : item.detailHref}
          showAccountActions={showAccountActions}
          collectionAction={
            collectionContext && collectionContext.activeCollectionId
              ? {
                  label: collectionContext.collectionItemKeySet.has(
                    item.source === "professional"
                      ? `professional:${item.slug}`
                      : `${item.source}:${item.id}`,
                  )
                    ? "Remove from collection"
                    : "Add to collection",
                  onClick: () => collectionContext.onToggle(item),
                }
              : undefined
          }
          onDeleteSuccess={(characterId) =>
            setVisibleItems((current) =>
              current.filter((currentItem) => currentItem.deleteCharacterId !== characterId),
            )
          }
        />
      ))}
    </div>
  );
}
