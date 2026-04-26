"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import FavoriteButton from "@/components/engagement/favorite-button";
import ReportCharacterButton from "@/components/moderation/report-character-button";
import { useToast } from "@/components/ui/toast-provider";
import { getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import { removeSavedCharacterFromAccount } from "@/lib/account";
import { type CharacterListCardView } from "@/lib/character-builder/list-item-mappers";

type CharacterListCardProps = {
  item: CharacterListCardView;
  ctaLabel?: string;
  href?: string;
  showAccountActions?: boolean;
  onDeleteSuccess?: (characterId: string) => void;
  collectionAction?: {
    label: string;
    onClick: () => void;
  };
};

const FAVORITES_STORAGE_KEY = "lovora.favorite.characters";
const RECENT_STORAGE_KEY = "lovora.recent.characters";

function pruneStorageList(key: string, value: string) {
  if (typeof window === "undefined") return;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    window.localStorage.setItem(
      key,
      JSON.stringify(parsed.filter((item) => item !== value)),
    );
  } catch {
    return;
  }
}

export default function CharacterListCard({
  item,
  ctaLabel = "Open",
  href,
  showAccountActions = false,
  onDeleteSuccess,
  collectionAction,
}: CharacterListCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { pushToast } = useToast();

  const originLine = [item.ageLabel, item.originLabel].filter(Boolean).join(" • ");
  const sourceLabel =
    item.source === "custom"
      ? "Your character"
      : item.source === "community"
        ? "Saved community character"
        : "Saved professional character";
  const detailHref = href ?? item.detailHref;

  async function handleDelete() {
    if (deleting) return;

    setDeleting(true);

    try {
      await removeSavedCharacterFromAccount({
        source: item.source,
        characterId: item.deleteCharacterId,
        slug: item.slug,
      });
      pruneStorageList(FAVORITES_STORAGE_KEY, item.slug);
      pruneStorageList(RECENT_STORAGE_KEY, item.slug);
      onDeleteSuccess?.(item.deleteCharacterId);
      if (!onDeleteSuccess) {
        router.refresh();
      }
    } catch (error) {
      pushToast({
        tone: "error",
        message: getFriendlyNetworkErrorMessage(error),
      });
    } finally {
      setConfirmingDelete(false);
      setDeleting(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] shadow-[0_18px_56px_rgba(0,0,0,0.2)]">
      <div className="relative">
        <Link href={detailHref} className="group block">
          {item.imageUrl ? (
            <div className="relative h-[19rem] w-full overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))] md:h-[21.5rem]">
              <Image
                src={item.imageUrl}
                alt={item.name}
                width={1200}
                height={768}
                unoptimized
                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
              />
            </div>
          ) : (
            <div className="flex h-[19rem] w-full items-center justify-center bg-gradient-to-br from-fuchsia-500/20 via-slate-900 to-cyan-500/20 md:h-[21.5rem]">
              <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] border border-white/10 bg-black/30 text-2xl font-semibold text-white/88">
                  {item.name.slice(0, 1)}
                </div>
                <div className="mt-2 text-sm text-white/45">
                  Saved avatar
                </div>
              </div>
            </div>
          )}
        </Link>
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton
            source={item.source}
            builtInCharacterSlug={item.builtInCharacterSlug}
            customCharacterId={item.customCharacterId}
            initialFavorited={item.initialFavorited}
            initialCount={item.favoriteCount}
          />
        </div>
        {item.customCharacterId ? (
          <div className="absolute right-3 top-[4.85rem] z-10">
            <ReportCharacterButton
              customCharacterId={item.customCharacterId}
              pagePath={detailHref}
              compact
            />
          </div>
        ) : null}
      </div>

      <div className="p-5 md:p-6">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/72">
            {sourceLabel}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/72">
            {item.visibilityLabel}
          </span>
          {item.isFeatured ? (
            <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-400/20 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-fuchsia-100">
              Featured
            </span>
          ) : null}
          {item.isFreeLocked ? (
            <span className="rounded-full border border-rose-400/30 bg-rose-400/15 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-rose-100">
              Locked on Free
            </span>
          ) : null}
        </div>

        <Link href={detailHref} className="mt-4 block transition hover:text-white">
          <div className="line-clamp-2 text-[1.45rem] font-semibold leading-[1.05] tracking-tight text-white transition group-hover:text-fuchsia-100 md:text-[1.6rem]">
            {item.name}
          </div>
          {originLine ? (
            <p className="mt-2 text-sm leading-6 text-white/66">{originLine}</p>
          ) : null}
        </Link>

        <Link href={detailHref} className="block transition hover:text-white">
          <p className="mt-4 line-clamp-2 text-sm leading-7 text-white/70 md:text-[0.95rem]">
            {item.storySummary || "Saved in your account and ready to reopen."}
          </p>
        </Link>

        {item.creatorName ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-[18px] border border-white/8 bg-black/20 px-4 py-3">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                Creator
              </div>
              {item.creatorHref ? (
                <Link href={item.creatorHref} className="mt-1 block text-sm text-white/82 hover:text-white">
                  {item.creatorName}
                </Link>
              ) : (
                <div className="mt-1 text-sm text-white/82">{item.creatorName}</div>
              )}
            </div>
            <div className="flex gap-2 text-[11px] text-white/52">
              {item.likeCount > 0 ? <span>{item.likeCount} likes</span> : null}
              {item.chatCount > 0 ? <span>{item.chatCount} chats</span> : null}
            </div>
          </div>
        ) : item.likeCount > 0 || item.chatCount > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {item.likeCount > 0 ? (
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100">
                {item.likeCount} likes
              </span>
            ) : null}
            {item.chatCount > 0 ? (
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/72">
                {item.chatCount} chats
              </span>
            ) : null}
          </div>
        ) : null}

        {showAccountActions ? (
          <div className="mt-5 flex items-center gap-3 border-t border-white/8 pt-4">
            <button
              type="button"
              onClick={() => router.push(detailHref)}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              View
            </button>
            <button
              type="button"
              onClick={() => router.push(item.chatHref)}
              className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:opacity-90"
            >
              Chat
            </button>
            {collectionAction ? (
              <button
                type="button"
                onClick={collectionAction.onClick}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
              >
                {collectionAction.label}
              </button>
            ) : null}
            {confirmingDelete ? (
              <>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Confirm"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={deleting}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                disabled={deleting}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Delete
              </button>
            )}
          </div>
        ) : href ? (
          <div className="mt-5 border-t border-white/8 pt-4">
            <Link
              href={href}
              className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
            >
              {ctaLabel}
            </Link>
          </div>
        ) : null}
      </div>
    </article>
  );
}
