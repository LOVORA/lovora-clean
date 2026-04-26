import type { Json } from "@/types/supabase";
import { getCustomCharacterVisibility, mergeCustomCharacterAdminPayload, toRecord } from "@/lib/character-admin";
import { createAdminClient } from "@/lib/supabase-admin";

export const CONTENT_REPORT_REASONS = [
  "Policy violation",
  "Minor-coded / age ambiguity",
  "Real person / celebrity imitation",
  "Spam / low quality",
  "Abuse / illegal exploitation",
] as const;

export type ContentReportReason = (typeof CONTENT_REPORT_REASONS)[number];

export type ContentReportAdminAction =
  | "mark_reviewed"
  | "hide_from_community"
  | "unpublish"
  | "disable_chat"
  | "feature"
  | "unfeature";

type ContentReportCharacterRow = {
  id: string;
  payload: Json | null;
};

export function isValidContentReportReason(value: string): value is ContentReportReason {
  return CONTENT_REPORT_REASONS.includes(value as ContentReportReason);
}

export async function applyReportCharacterAction(args: {
  characterId: string;
  action: Exclude<ContentReportAdminAction, "mark_reviewed">;
}) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("custom_characters")
    .select("id, payload")
    .eq("id", args.characterId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Character not found.");
  }

  const row = data as ContentReportCharacterRow;
  const payload = toRecord(row.payload);
  const visibility = getCustomCharacterVisibility(payload);

  const nextPayload =
    args.action === "hide_from_community"
      ? mergeCustomCharacterAdminPayload({
          payload: row.payload,
          surfaceVisibility: {
            ...visibility,
            showInCommunityList: false,
          },
        })
      : args.action === "unpublish"
        ? mergeCustomCharacterAdminPayload({
            payload: row.payload,
            visibility: "private",
            surfaceVisibility: {
              ...visibility,
              showInCommunityList: false,
            },
          })
        : args.action === "disable_chat"
          ? mergeCustomCharacterAdminPayload({
              payload: row.payload,
              surfaceVisibility: {
                ...visibility,
                chatEnabled: false,
              },
            })
          : args.action === "feature"
            ? mergeCustomCharacterAdminPayload({
                payload: row.payload,
                adminFeatured: true,
                surfaceVisibility: visibility,
              })
            : mergeCustomCharacterAdminPayload({
                payload: row.payload,
                adminFeatured: false,
                surfaceVisibility: visibility,
              });

  const { error: updateError } = await admin
    .from("custom_characters")
    .update({
      payload: nextPayload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", args.characterId);

  if (updateError) {
    throw new Error(updateError.message);
  }
}
