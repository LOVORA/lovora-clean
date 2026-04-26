import type { SupabaseClient } from "@supabase/supabase-js";
import type { ImageStudioFormState } from "@/lib/photo-studio/types";
import type { Database, Json } from "@/types/supabase";

type AnyClient = Pick<SupabaseClient<Database>, "from">;
type StudioSource = "professional" | "community" | "custom";

export type SavedStudioLook = {
  id: string;
  label: string;
  formState: ImageStudioFormState;
  selectionSummary: string[];
  previewImageUrl: string | null;
  updatedAt: string;
};

export type StudioSessionEntry = {
  id: string;
  formState: ImageStudioFormState;
  selectionSummary: string[];
  lastPreviewImageUrl: string | null;
  updatedAt: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clean(value?: string | null) {
  return (value ?? "").trim();
}

function toJson(value: unknown): Json {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => toJson(item));
  }
  if (isRecord(value)) {
    const next: Record<string, Json> = {};
    for (const [key, nested] of Object.entries(value)) {
      next[key] = toJson(nested);
    }
    return next;
  }
  return String(value);
}

function parseFormState(value: unknown): ImageStudioFormState | null {
  if (!isRecord(value)) return null;
  const studioMode = value.studioMode === "adult" ? "adult" : "normal";
  const poseCategory = value.poseCategory === "adult" ? "adult" : "normal";
  const backgroundPreset = clean(typeof value.backgroundPreset === "string" ? value.backgroundPreset : "");
  const posePreset = clean(typeof value.posePreset === "string" ? value.posePreset : "");
  if (!backgroundPreset || !posePreset) return null;

  return {
    studioMode,
    poseCategory,
    backgroundPreset,
    posePreset,
    outfitPreset:
      typeof value.outfitPreset === "string" && clean(value.outfitPreset)
        ? clean(value.outfitPreset)
        : null,
    adultExposure: value.adultExposure === "naked" ? "naked" : "bikini",
  };
}

function mapTarget(args: {
  source: StudioSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
}) {
  return {
    source: args.source,
    built_in_character_slug:
      args.source === "professional" ? clean(args.builtInCharacterSlug) || null : null,
    custom_character_id:
      args.source === "professional" ? null : clean(args.customCharacterId) || null,
  };
}

export async function listSavedStudioLooks(args: {
  client: AnyClient;
  userId: string;
  source: StudioSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
}) {
  const target = mapTarget(args);
  const builder =
    args.source === "professional"
      ? args.client
          .from("saved_studio_looks")
          .select("*")
          .eq("user_id", args.userId)
          .eq("source", args.source)
          .eq("built_in_character_slug", target.built_in_character_slug ?? "")
      : args.client
          .from("saved_studio_looks")
          .select("*")
          .eq("user_id", args.userId)
          .eq("source", args.source)
          .eq("custom_character_id", target.custom_character_id ?? "");

  const { data, error } = await builder.order("updated_at", { ascending: false }).limit(12);
  if (error) throw new Error(error.message);

  return ((data ?? []) as Array<Database["public"]["Tables"]["saved_studio_looks"]["Row"]>)
    .map((row) => {
      const formState = parseFormState(row.form_state);
      if (!formState) return null;
      return {
        id: row.id,
        label: clean(row.label) || "Saved look",
        formState,
        selectionSummary: Array.isArray(row.selection_summary)
          ? row.selection_summary.filter((item): item is string => typeof item === "string")
          : [],
        previewImageUrl: clean(row.preview_image_url) || null,
        updatedAt: row.updated_at,
      } satisfies SavedStudioLook;
    })
    .filter((item): item is SavedStudioLook => item !== null);
}

export async function saveStudioLook(args: {
  client: AnyClient;
  userId: string;
  source: StudioSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
  label: string;
  formState: ImageStudioFormState;
  selectionSummary: string[];
  previewImageUrl?: string | null;
}) {
  const target = mapTarget(args);
  const { data, error } = await args.client
    .from("saved_studio_looks")
    .insert({
      user_id: args.userId,
      source: args.source,
      built_in_character_slug: target.built_in_character_slug,
      custom_character_id: target.custom_character_id,
      label: clean(args.label) || "Saved look",
      form_state: toJson(args.formState),
      selection_summary: toJson(args.selectionSummary),
      preview_image_url: clean(args.previewImageUrl) || null,
    })
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function listStudioSessions(args: {
  client: AnyClient;
  userId: string;
  source: StudioSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
}) {
  const target = mapTarget(args);
  const builder =
    args.source === "professional"
      ? args.client
          .from("studio_sessions")
          .select("*")
          .eq("user_id", args.userId)
          .eq("source", args.source)
          .eq("built_in_character_slug", target.built_in_character_slug ?? "")
      : args.client
          .from("studio_sessions")
          .select("*")
          .eq("user_id", args.userId)
          .eq("source", args.source)
          .eq("custom_character_id", target.custom_character_id ?? "");

  const { data, error } = await builder.order("updated_at", { ascending: false }).limit(8);
  if (error) throw new Error(error.message);

  return ((data ?? []) as Array<Database["public"]["Tables"]["studio_sessions"]["Row"]>)
    .map((row) => {
      const formState = parseFormState(row.form_state);
      if (!formState) return null;
      return {
        id: row.id,
        formState,
        selectionSummary: Array.isArray(row.selection_summary)
          ? row.selection_summary.filter((item): item is string => typeof item === "string")
          : [],
        lastPreviewImageUrl: clean(row.last_preview_image_url) || null,
        updatedAt: row.updated_at,
      } satisfies StudioSessionEntry;
    })
    .filter((item): item is StudioSessionEntry => item !== null);
}

export async function trackStudioSession(args: {
  client: AnyClient;
  userId: string;
  source: StudioSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
  formState: ImageStudioFormState;
  selectionSummary: string[];
  lastPreviewImageUrl?: string | null;
  lastSavedImageId?: string | null;
}) {
  const target = mapTarget(args);
  const { error } = await args.client.from("studio_sessions").insert({
    user_id: args.userId,
    source: args.source,
    built_in_character_slug: target.built_in_character_slug,
    custom_character_id: target.custom_character_id,
    form_state: toJson(args.formState),
    selection_summary: toJson(args.selectionSummary),
    last_preview_image_url: clean(args.lastPreviewImageUrl) || null,
    last_saved_image_id: clean(args.lastSavedImageId) || null,
  });

  if (error) throw new Error(error.message);
}
