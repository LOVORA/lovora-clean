import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConversationMemoryState } from "@/lib/conversation-memory";
import type { Database } from "@/types/supabase";

type AnyClient = Pick<SupabaseClient<Database>, "from">;

export type RelationshipSource = "professional" | "community" | "custom";

export type CharacterRelationshipState = {
  source: RelationshipSource;
  builtInCharacterSlug: string | null;
  customCharacterId: string | null;
  trust: number;
  comfort: number;
  tension: number;
  attachment: number;
  openness: number;
  progressionStage: string;
  lastMeaningfulShiftAt: string | null;
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function clean(value?: string | null) {
  return (value ?? "").trim();
}

export function createDefaultRelationshipState(input: {
  source: RelationshipSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
}): CharacterRelationshipState {
  return {
    source: input.source,
    builtInCharacterSlug: clean(input.builtInCharacterSlug) || null,
    customCharacterId: clean(input.customCharacterId) || null,
    trust: 18,
    comfort: 16,
    tension: 24,
    attachment: 10,
    openness: 12,
    progressionStage: "new",
    lastMeaningfulShiftAt: null,
  };
}

function deriveProgressionStage(state: CharacterRelationshipState) {
  const closeness = state.trust + state.comfort + state.attachment + state.openness;
  if (closeness >= 240) return "bonded";
  if (closeness >= 180) return "deepening";
  if (closeness >= 120) return "warming";
  return "new";
}

export function buildRelationshipDirectiveLines(state: CharacterRelationshipState) {
  return [
    "HIDDEN RELATIONSHIP METER",
    `Current progression stage: ${state.progressionStage}.`,
    `Trust ${state.trust}/100, comfort ${state.comfort}/100, tension ${state.tension}/100, attachment ${state.attachment}/100, openness ${state.openness}/100.`,
    "Let this hidden bond state influence pace, permission, closeness, and how much emotional certainty the character has earned.",
    "Do not expose these scores or mention any hidden meter directly.",
  ];
}

export function evolveRelationshipState(args: {
  current: CharacterRelationshipState;
  userMessage: string;
  assistantReply: string;
  memoryState?: ConversationMemoryState | null;
}) {
  const userText = args.userMessage.toLowerCase();
  const replyText = args.assistantReply.toLowerCase();
  const next = { ...args.current };

  const isWarm =
    /(miss|trust|stay|love|care|need you|glad|thank you|safe|comfort)/.test(userText) ||
    /(soft|careful|warm|closer|stay|gentle|honest|open)/.test(replyText);
  const isConflict =
    /(leave|angry|mad|upset|hate|stop|don't|do not|wrong|fight)/.test(userText);
  const isTense =
    /(jealous|possess|closer|want|ache|pull|tension|need)/.test(replyText);

  next.trust = clamp(
    next.trust +
      (isWarm ? 6 : 2) -
      (isConflict ? 3 : 0) +
      Math.round((args.memoryState?.bondState?.trust ?? 0) / 40),
  );
  next.comfort = clamp(
    next.comfort +
      (isWarm ? 5 : 1) -
      (isConflict ? 4 : 0) +
      Math.round((args.memoryState?.bondState?.comfort ?? 0) / 40),
  );
  next.tension = clamp(
    next.tension + (isTense ? 4 : 1) + (isConflict ? 3 : 0),
  );
  next.attachment = clamp(
    next.attachment + (isWarm ? 4 : 1) + Math.round(next.trust / 50),
  );
  next.openness = clamp(
    next.openness +
      (isWarm ? 4 : 1) -
      (isConflict ? 2 : 0) +
      Math.round((args.memoryState?.permissionState?.emotionalPermission ?? 0) / 50),
  );
  next.progressionStage = deriveProgressionStage(next);
  next.lastMeaningfulShiftAt = new Date().toISOString();

  return next;
}

export async function getRelationshipState(args: {
  client: AnyClient;
  userId: string;
  source: RelationshipSource;
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
}) {
  const base = createDefaultRelationshipState(args);
  const builder =
    args.source === "professional"
      ? args.client
          .from("character_relationship_state")
          .select("*")
          .eq("user_id", args.userId)
          .eq("source", args.source)
          .eq("built_in_character_slug", base.builtInCharacterSlug ?? "")
      : args.client
          .from("character_relationship_state")
          .select("*")
          .eq("user_id", args.userId)
          .eq("source", args.source)
          .eq("custom_character_id", base.customCharacterId ?? "");

  const { data, error } = await builder.maybeSingle();
  if (error) {
    throw new Error(error.message);
  }

  if (!data) return base;
  const row = data as Database["public"]["Tables"]["character_relationship_state"]["Row"];

  return {
    source: args.source,
    builtInCharacterSlug: base.builtInCharacterSlug,
    customCharacterId: base.customCharacterId,
    trust: typeof row.trust === "number" ? row.trust : base.trust,
    comfort: typeof row.comfort === "number" ? row.comfort : base.comfort,
    tension: typeof row.tension === "number" ? row.tension : base.tension,
    attachment: typeof row.attachment === "number" ? row.attachment : base.attachment,
    openness: typeof row.openness === "number" ? row.openness : base.openness,
    progressionStage: clean(row.progression_stage) || base.progressionStage,
    lastMeaningfulShiftAt:
      typeof row.last_meaningful_shift_at === "string"
        ? row.last_meaningful_shift_at
        : null,
  };
}

export async function saveRelationshipState(args: {
  client: AnyClient;
  userId: string;
  state: CharacterRelationshipState;
}) {
  const existingBuilder =
    args.state.source === "professional"
      ? args.client
          .from("character_relationship_state")
          .select("id")
          .eq("user_id", args.userId)
          .eq("source", args.state.source)
          .eq("built_in_character_slug", args.state.builtInCharacterSlug ?? "")
      : args.client
          .from("character_relationship_state")
          .select("id")
          .eq("user_id", args.userId)
          .eq("source", args.state.source)
          .eq("custom_character_id", args.state.customCharacterId ?? "");

  const { data: existing, error: existingError } = await existingBuilder.maybeSingle();
  if (existingError) throw new Error(existingError.message);

  const payload = {
    user_id: args.userId,
    source: args.state.source,
    built_in_character_slug: args.state.builtInCharacterSlug,
    custom_character_id: args.state.customCharacterId,
    trust: args.state.trust,
    comfort: args.state.comfort,
    tension: args.state.tension,
    attachment: args.state.attachment,
    openness: args.state.openness,
    progression_stage: args.state.progressionStage,
    last_meaningful_shift_at: args.state.lastMeaningfulShiftAt,
  };

  if (existing?.id) {
    const { error } = await args.client
      .from("character_relationship_state")
      .update(payload)
      .eq("id", existing.id)
      .eq("user_id", args.userId);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await args.client.from("character_relationship_state").insert(payload);
  if (error) throw new Error(error.message);
}
