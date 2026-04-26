"use client";

import { useMemo, useState } from "react";
import CharacterListGrid from "@/components/characters/character-list-grid";
import InlineBanner from "@/components/ui/inline-banner";
import { useToast } from "@/components/ui/toast-provider";
import { fetchJson, getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import type { CharacterListCardView } from "@/lib/character-builder/list-item-mappers";

type MyCharactersBrowserProps = {
  items: CharacterListCardView[];
  collections: Array<{ id: string; name: string; created_at: string }>;
  collectionItems: Array<{
    collection_id: string;
    source: "professional" | "community" | "custom";
    built_in_character_slug: string | null;
    custom_character_id: string | null;
  }>;
};

type FilterValue = "all" | "favorites" | "created" | "saved" | "collections";

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "favorites", label: "Favorites" },
  { value: "created", label: "Created" },
  { value: "saved", label: "Saved" },
  { value: "collections", label: "Collections" },
];

export default function MyCharactersBrowser({
  items,
  collections,
  collectionItems,
}: MyCharactersBrowserProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [collectionList, setCollectionList] = useState(collections);
  const [collectionItemList, setCollectionItemList] = useState(collectionItems);
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    collections[0]?.id ?? null,
  );
  const [newCollectionName, setNewCollectionName] = useState("");
  const [savingCollection, setSavingCollection] = useState(false);
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [editingCollectionName, setEditingCollectionName] = useState("");
  const [busyCollectionId, setBusyCollectionId] = useState<string | null>(null);
  const [banner, setBanner] = useState<null | { tone: "success" | "error"; message: string }>(
    null,
  );
  const { pushToast } = useToast();

  const counts = useMemo(
    () => ({
      all: items.length,
      favorites: items.filter((item) => item.initialFavorited).length,
      created: items.filter((item) => item.source === "custom").length,
      saved: items.filter((item) => item.source !== "custom").length,
      collections: collectionList.length,
    }),
    [items, collectionList],
  );

  const collectionItemMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const entry of collectionItemList) {
      const key =
        entry.source === "professional"
          ? `professional:${entry.built_in_character_slug ?? ""}`
          : `${entry.source}:${entry.custom_character_id ?? ""}`;
      if (!map.has(entry.collection_id)) {
        map.set(entry.collection_id, new Set());
      }
      map.get(entry.collection_id)?.add(key);
    }
    return map;
  }, [collectionItemList]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "favorites") {
      return items.filter((item) => item.initialFavorited);
    }
    if (activeFilter === "created") {
      return items.filter((item) => item.source === "custom");
    }
    if (activeFilter === "saved") {
      return items.filter((item) => item.source !== "custom");
    }
    if (activeFilter === "collections") {
      const collectionId = activeCollectionId;
      if (!collectionId) return [];
      const set = collectionItemMap.get(collectionId) ?? new Set();
      return items.filter((item) =>
        set.has(
          item.source === "professional"
            ? `professional:${item.slug}`
            : `${item.source}:${item.id}`,
        ),
      );
    }
    return items;
  }, [activeCollectionId, activeFilter, collectionItemMap, items]);

  async function handleCreateCollection() {
    if (!newCollectionName.trim() || savingCollection) return;
    setSavingCollection(true);
    try {
      const payload = await fetchJson<{
        ok: true;
        collection: { id: string; name: string; created_at: string };
      }>("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: newCollectionName }),
      });

      const createdCollection = payload.collection;
      setCollectionList((prev) => [createdCollection, ...prev]);
      setActiveCollectionId(createdCollection.id);
      setNewCollectionName("");
      setBanner({ tone: "success", message: "Collection created." });
      pushToast({ tone: "success", message: "Collection created." });
    } catch (error) {
      const message = getFriendlyNetworkErrorMessage(error);
      setBanner({ tone: "error", message });
    } finally {
      setSavingCollection(false);
    }
  }

  async function handleToggleCollection(item: CharacterListCardView) {
    if (!activeCollectionId) return;
    const key =
      item.source === "professional"
        ? `professional:${item.slug}`
        : `${item.source}:${item.id}`;
    const exists = collectionItemMap.get(activeCollectionId)?.has(key);

    const body =
      item.source === "professional"
        ? {
            collectionId: activeCollectionId,
            source: "professional",
            builtInCharacterSlug: item.slug,
          }
        : {
            collectionId: activeCollectionId,
            source: item.source,
            customCharacterId: item.id,
          };

    try {
      await fetchJson<{ ok: true }>("/api/collections/items", {
        method: exists ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
    } catch (error) {
      const message = getFriendlyNetworkErrorMessage(error);
      setBanner({ tone: "error", message });
      pushToast({ tone: "error", message });
      return;
    }

    setCollectionItemList((prev) => {
      if (exists) {
        return prev.filter((entry) => {
          if (entry.collection_id !== activeCollectionId) return true;
          if (item.source === "professional") {
            return entry.built_in_character_slug !== item.slug;
          }
          return entry.custom_character_id !== item.id;
        });
      }
      return [
        ...prev,
        {
          collection_id: activeCollectionId,
          source: item.source,
          built_in_character_slug: item.source === "professional" ? item.slug : null,
          custom_character_id: item.source === "professional" ? null : item.id,
        },
      ];
    });

    const actionLabel = exists ? "Removed from collection." : "Added to collection.";
    setBanner({ tone: "success", message: actionLabel });
    pushToast({ tone: "success", message: actionLabel });
  }

  async function handleRenameCollection(collectionId: string) {
    if (!editingCollectionName.trim() || busyCollectionId) return;
    setBusyCollectionId(collectionId);

    try {
      const payload = await fetchJson<{
        ok: true;
        collection: { id: string; name: string; created_at: string };
      }>(`/api/collections/${collectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: editingCollectionName }),
      });

      setCollectionList((prev) =>
        prev.map((item) =>
          item.id === collectionId ? { ...item, name: payload.collection.name } : item,
        ),
      );
      setEditingCollectionId(null);
      setEditingCollectionName("");
      setBanner({ tone: "success", message: "Collection renamed." });
      pushToast({ tone: "success", message: "Collection renamed." });
    } catch (error) {
      const message = getFriendlyNetworkErrorMessage(error);
      setBanner({ tone: "error", message });
    } finally {
      setBusyCollectionId(null);
    }
  }

  async function handleDeleteCollection(collectionId: string) {
    if (busyCollectionId) return;
    setBusyCollectionId(collectionId);

    try {
      await fetchJson<{ ok: true }>(`/api/collections/${collectionId}`, {
        method: "DELETE",
        credentials: "include",
      });

      setCollectionList((prev) => prev.filter((item) => item.id !== collectionId));
      setCollectionItemList((prev) => prev.filter((item) => item.collection_id !== collectionId));
      setActiveCollectionId((current) => (current === collectionId ? null : current));
      setBanner({ tone: "success", message: "Collection deleted." });
      pushToast({ tone: "success", message: "Collection deleted." });
    } catch (error) {
      const message = getFriendlyNetworkErrorMessage(error);
      setBanner({ tone: "error", message });
    } finally {
      setBusyCollectionId(null);
    }
  }

  return (
    <div className="space-y-6">
      {banner ? <InlineBanner tone={banner.tone}>{banner.message}</InlineBanner> : null}
      <div className="flex flex-wrap gap-3">
        {FILTERS.map((filter) => {
          const active = filter.value === activeFilter;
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

      {activeFilter === "collections" ? (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <div className="space-y-4">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                New collection
              </div>
              <input
                value={newCollectionName}
                onChange={(event) => setNewCollectionName(event.target.value)}
                placeholder="Collection name"
                className="mt-3 w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
              />
              <button
                type="button"
                onClick={handleCreateCollection}
                disabled={savingCollection || !newCollectionName.trim()}
                className="mt-3 w-full rounded-full bg-white px-3 py-2 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingCollection ? "Creating..." : "Create"}
              </button>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-white/40">
                Collections
              </div>
              <div className="mt-3 space-y-2">
                {collectionList.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 px-4 py-4 text-sm text-white/60">
                    No collections yet. Create one to keep favorite characters grouped by mood,
                    relationship, or scene.
                  </div>
                ) : (
                  collectionList.map((collection) => {
                    const active = collection.id === activeCollectionId;
                    return (
                      <div
                        key={collection.id}
                        className={
                          active
                            ? "rounded-[22px] border border-fuchsia-400/25 bg-fuchsia-400/12 p-3"
                            : "rounded-[22px] border border-white/10 bg-white/5 p-3"
                        }
                      >
                        {editingCollectionId === collection.id ? (
                          <div className="space-y-2">
                            <input
                              value={editingCollectionName}
                              onChange={(event) => setEditingCollectionName(event.target.value)}
                              className="w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none transition focus:border-fuchsia-400/35"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleRenameCollection(collection.id)}
                                disabled={busyCollectionId === collection.id}
                                className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-black"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCollectionId(null);
                                  setEditingCollectionName("");
                                }}
                                className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/72"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setActiveCollectionId(collection.id)}
                              className="w-full text-left"
                            >
                              <div
                                className={
                                  active ? "text-sm text-fuchsia-100" : "text-sm text-white/82"
                                }
                              >
                                {collection.name}
                              </div>
                            </button>
                            <div className="mt-3 flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCollectionId(collection.id);
                                  setEditingCollectionName(collection.name);
                                }}
                                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/72"
                              >
                                Rename
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCollection(collection.id)}
                                disabled={busyCollectionId === collection.id}
                                className="rounded-full border border-rose-400/25 bg-rose-400/10 px-3 py-1 text-[11px] text-rose-100 disabled:opacity-60"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <CharacterListGrid
            items={filteredItems}
            emptyEyebrow="Collections"
            emptyTitle="No characters in this collection"
            emptyDescription="Save a few strong characters into one place so you can reopen them fast."
            emptyPrimaryCta={{
              label: "Browse characters",
              href: "/",
            }}
            emptySecondaryCta={{
              label: "Create character",
              href: "/create-character",
            }}
            showAccountActions
            collectionContext={{
              activeCollectionId,
              collectionItemKeySet: collectionItemMap.get(activeCollectionId ?? "") ?? new Set(),
              onToggle: handleToggleCollection,
            }}
          />
        </div>
      ) : (
        <CharacterListGrid
          items={filteredItems}
          emptyEyebrow={activeFilter === "favorites" ? "Favorites" : "My library"}
          emptyTitle={
            activeFilter === "favorites"
              ? "No favorites yet"
              : "No characters in this view"
          }
          emptyDescription={
            activeFilter === "favorites"
              ? "Save the characters you want to come back to, then this becomes your fast-entry shelf."
              : "Create one strong character or open one from the home feed, then come back here when you want your own library."
          }
          emptyPrimaryCta={{
            label: activeFilter === "favorites" ? "Browse characters" : "Create character",
            href: activeFilter === "favorites" ? "/" : "/create-character",
          }}
          emptySecondaryCta={{
            label: activeFilter === "favorites" ? "Open community" : "Browse characters",
            href: activeFilter === "favorites" ? "/community" : "/",
          }}
          showAccountActions
        />
      )}
    </div>
  );
}
