"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { removeSavedCharacterFromAccount } from "@/lib/account";
import { getFriendlyNetworkErrorMessage } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast-provider";

type MyCharacterDeleteButtonProps = {
  characterId: string;
  slug: string;
  name: string;
};

export default function MyCharacterDeleteButton({
  characterId,
  slug,
  name,
}: MyCharacterDeleteButtonProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (deleting) return;

    setDeleting(true);

    try {
      await removeSavedCharacterFromAccount({
        source: "custom",
        characterId,
        slug,
      });
      pushToast({
        tone: "success",
        message: "Character deleted permanently.",
      });
      router.push("/my-characters");
      router.refresh();
    } catch (error) {
      pushToast({
        tone: "error",
        message: getFriendlyNetworkErrorMessage(error),
      });
      setDeleting(false);
      setOpen(false);
    }
  }

  return (
    <>
      <div className="rounded-[16px] border border-rose-400/18 bg-rose-400/8 p-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-rose-100/70">
              Danger zone
            </div>
            <div className="mt-1 text-sm text-white/78">Permanent account removal.</div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-w-[136px] items-center justify-center rounded-full border border-rose-400/28 bg-rose-400/14 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-400/20"
          >
            Delete Character
          </button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020] shadow-[0_30px_120px_rgba(0,0,0,0.55)]">
            <div className="border-b border-white/10 p-6">
              <div className="text-[11px] uppercase tracking-[0.2em] text-rose-100/70">
                Permanent delete
              </div>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                Delete {name}?
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/68">
                This permanently deletes the character, its saved photos, and its related private chat data from your account.
              </p>
            </div>

            <div className="space-y-3 p-6 text-sm text-white/74">
              <div className="rounded-[20px] border border-rose-400/18 bg-rose-400/10 px-4 py-3 leading-6 text-rose-100">
                This action cannot be undone.
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/[0.03] px-4 py-3 leading-6">
                If you only want to stop showing the character publicly, use the Community visibility control instead.
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 p-6">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={deleting}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/82 transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full bg-rose-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
