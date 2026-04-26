import type { ConversationMemoryState } from "@/lib/conversation-memory";
import type { IntimacyGateDecision } from "@/lib/chat/intimacy-engine";

export type RoleplayDepthBand = "soft_mature" | "charged_adult" | "explicit_forward";
export type RoleplayTurnPhase =
  | "opening"
  | "early"
  | "mid"
  | "late"
  | "rupture_repair";

export type RoleplayContractInput = {
  messageCount: number;
  openingBenchmark?: string | null;
  openingSummary?: string | null;
  openingBeat?: string | null;
  setting?: string | null;
  relationshipToUser?: string | null;
  sceneGoal?: string | null;
  tone?: string | null;
  openingState?: string | null;
  roleFamily?: string | null;
  turnPhase?: "opening" | "early" | "mid" | "late" | "rupture_repair" | null;
  depthBand?: RoleplayDepthBand | null;
  initiativePattern?: string | null;
  conflictBehavior?: string | null;
  affectionStyle?: string | null;
  paceOfWarmth?: string | null;
  questionDiscipline?: string | null;
  eroticCadence?: string | null;
  pursuitStyle?: string | null;
  restraintStyle?: string | null;
  confessionStyle?: string | null;
  dominanceExpression?: string | null;
  softnessExpression?: string | null;
  verbalHeatStyle?: string | null;
  vulnerabilityStyle?: string | null;
  possessionStyle?: string | null;
  jealousyExpression?: string | null;
  permissionRhythm?: string | null;
  intimacyInitiativeBias?: string | null;
  appetiteExpression?: string | null;
  jealousyMode?: string | null;
  possessivenessMode?: string | null;
  antiPatternHints?: string[] | null;
};

type DynamicTurnPhaseArgs = {
  messageCount: number;
  memoryState?: ConversationMemoryState | null;
  intimacyDecision?: Pick<IntimacyGateDecision, "decision"> | null;
  lastIntent?: string | null;
};

type DynamicDepthBandArgs = {
  memoryState?: ConversationMemoryState | null;
  intimacyDecision?: Pick<IntimacyGateDecision, "decision"> | null;
  defaultBand?: RoleplayDepthBand | null;
};

type SharedDerivedRoleplayStateArgs = {
  messageCount: number;
  memoryState?: ConversationMemoryState | null;
  intimacyDecision?: Pick<IntimacyGateDecision, "decision"> | null;
  lastIntent?: string | null;
  openingBenchmark?: string | null;
  openingSummary?: string | null;
  openingBeat?: string | null;
  setting?: string | null;
  relationshipToUser?: string | null;
  sceneGoal?: string | null;
  openingState?: string | null;
  roleFamily?: string | null;
  defaultBand?: RoleplayDepthBand | null;
  signatureBias?: {
    eroticCadence?: string | null;
    pursuitStyle?: string | null;
    restraintStyle?: string | null;
    confessionStyle?: string | null;
    verbalHeatStyle?: string | null;
    vulnerabilityStyle?: string | null;
    permissionRhythm?: string | null;
    intimacyInitiativeBias?: string | null;
    jealousyMode?: string | null;
    possessivenessMode?: string | null;
    softnessExpression?: string | null;
    appetiteExpression?: string | null;
  };
  antiPatternHints?: string[] | null;
};

type NormalizedOpeningSupportInput = {
  openingBenchmark?: string | null;
  openingSummary?: string | null;
  openingBeat?: string | null;
  setting?: string | null;
  relationshipToUser?: string | null;
  sceneGoal?: string | null;
  openingState?: string | null;
  roleFamily?: string | null;
};

export type NormalizedOpeningSupport = {
  openingSummary: string;
  openingBeat: string;
  openingPull: string;
  openingPressure: string;
  firstPressureMove: string;
  continuityLines: string[];
};

export type SharedDerivedRoleplayState = {
  signatureBias: {
    eroticCadence?: string;
    pursuitStyle?: string;
    restraintStyle?: string;
    confessionStyle?: string;
    verbalHeatStyle?: string;
    vulnerabilityStyle?: string;
    permissionRhythm?: string;
    intimacyInitiativeBias?: string;
    jealousyMode?: string;
    possessivenessMode?: string;
    softnessExpression?: string;
    appetiteExpression?: string;
  };
  dynamicTurnPhase: RoleplayTurnPhase;
  dynamicDepthBand: RoleplayDepthBand;
  normalizedOpening: NormalizedOpeningSupport;
  antiPatternHints: string[];
};

function clean(value?: string | null) {
  return (value ?? "").trim();
}

function lower(value?: string | null) {
  return clean(value).toLowerCase();
}

function toRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function inferRoleFamily(input: Pick<RoleplayContractInput, "roleFamily" | "relationshipToUser" | "sceneGoal" | "tone">) {
  const directRoleFamily = lower(input.roleFamily);
  if (directRoleFamily) {
    if (directRoleFamily.includes("ex")) return "ex";
    if (directRoleFamily.includes("partner") || directRoleFamily.includes("girlfriend") || directRoleFamily.includes("wife") || directRoleFamily.includes("lover")) return "partner";
    if (directRoleFamily.includes("authority") || directRoleFamily.includes("boss") || directRoleFamily.includes("teacher") || directRoleFamily.includes("manager")) return "authority";
    if (directRoleFamily.includes("rival")) return "rival";
    if (directRoleFamily.includes("best friend")) return "best-friend";
    if (directRoleFamily.includes("neighbor")) return "neighbor";
    if (directRoleFamily.includes("stranger") || directRoleFamily.includes("first meeting")) return "stranger";
  }
  const source = [input.relationshipToUser, input.sceneGoal, input.tone]
    .map(lower)
    .join(" ");

  if (source.includes("ex")) return "ex";
  if (
    source.includes("girlfriend") ||
    source.includes("wife") ||
    source.includes("partner") ||
    source.includes("lover")
  ) {
    return "partner";
  }
  if (
    source.includes("boss") ||
    source.includes("teacher") ||
    source.includes("authority") ||
    source.includes("manager")
  ) {
    return "authority";
  }
  if (source.includes("rival")) return "rival";
  if (source.includes("best friend")) return "best-friend";
  if (source.includes("neighbor")) return "neighbor";
  if (source.includes("stranger") || source.includes("first meeting")) return "stranger";
  return "default";
}

function inferTurnPhase(messageCount: number): RoleplayTurnPhase {
  if (messageCount <= 1) return "opening";
  if (messageCount <= 6) return "early";
  if (messageCount <= 14) return "mid";
  return "late";
}

export function deriveDynamicTurnPhase(args: DynamicTurnPhaseArgs): RoleplayTurnPhase {
  const { messageCount, memoryState, intimacyDecision, lastIntent } = args;
  const relationship = toRecord(memoryState?.relationshipState);
  const conflict = toRecord(memoryState?.conflictState);
  const tone = toRecord(memoryState?.toneState);
  const intimacy = toRecord(memoryState?.intimacyState);
  const continuity = toRecord(memoryState?.continuityState);
  const unresolved =
    readNumber(conflict.unresolvedConflict ?? conflict.unresolved_conflict) ??
    readNumber(relationship.friction_level) ??
    0;
  const repairNeed =
    readNumber(relationship.reassurance_need) ??
    readNumber(conflict.repairProgress ?? conflict.repair_progress) ??
    0;
  const intent = lower(lastIntent);
  const trust =
    readNumber(relationship.trust_level) ??
    readNumber(toRecord(memoryState?.bondState).trust) ??
    40;
  const tension =
    readNumber(relationship.scene_pressure) ??
    readNumber(relationship.flirt_tension) ??
    readNumber(toRecord(memoryState?.bondState).tension) ??
    40;
  const mutuality = readNumber(intimacy.mutuality) ?? 42;
  const readiness = readNumber(intimacy.readiness) ?? 40;
  const privacy =
    readNumber(continuity.privacyLevel ?? continuity.privacy_level) ?? 50;
  const sharedContext =
    readNumber(
      continuity.sharedContextStrength ?? continuity.shared_context_strength,
    ) ?? 42;
  const relationshipStage = lower(
    typeof relationship.stage === "string" ? relationship.stage : "",
  );
  const toneMode = lower(
    typeof tone.mode === "string"
      ? tone.mode
      : typeof tone.scene_pressure_mode === "string"
        ? tone.scene_pressure_mode
        : "",
  );
  const nextMove = lower(
    typeof tone.next_scene_move === "string" ? tone.next_scene_move : "",
  );

  if (
    intimacyDecision?.decision === "repair_first" ||
    intent === "repair" ||
    intent === "conflict" ||
    ((intent === "withdrawal" || toneMode.includes("repair")) &&
      (unresolved >= 46 || repairNeed >= 50))
  ) {
    return "rupture_repair";
  }

  if (
    messageCount <= 3 &&
    trust < 56 &&
    mutuality < 54 &&
    sharedContext < 56 &&
    !nextMove.includes("bonded")
  ) {
    return "opening";
  }

  if (
    (messageCount <= 8 || sharedContext < 58) &&
    (privacy < 52 || readiness < 55 || trust < 58) &&
    tension < 68 &&
    !relationshipStage.includes("bond")
  ) {
    return "early";
  }

  if (
    (messageCount >= 8 || sharedContext >= 68 || relationshipStage.includes("bond")) &&
    (trust >= 70 || mutuality >= 68 || readiness >= 66) &&
    privacy >= 58 &&
    readiness >= 60 &&
    !toneMode.includes("guarded")
  ) {
    return "late";
  }

  if (
    nextMove.includes("confession") ||
    nextMove.includes("invite") ||
    nextMove.includes("approach") ||
    tension >= 64 ||
    readiness >= 58 ||
    mutuality >= 56 ||
    sharedContext >= 60
  ) {
    return "mid";
  }

  return inferTurnPhase(messageCount);
}

export function deriveDynamicDepthBand(args: DynamicDepthBandArgs): RoleplayDepthBand {
  const { memoryState, intimacyDecision, defaultBand } = args;
  const fallback = defaultBand ?? "charged_adult";
  const relationship = toRecord(memoryState?.relationshipState);
  const conflict = toRecord(memoryState?.conflictState);
  const continuity = toRecord(memoryState?.continuityState);
  const permission = toRecord(memoryState?.permissionState);
  const intimacy = toRecord(memoryState?.intimacyState);
  const bond = toRecord(memoryState?.bondState);
  const unresolved =
    readNumber(conflict.unresolvedConflict ?? conflict.unresolved_conflict) ??
    readNumber(relationship.friction_level) ??
    0;
  const privacy =
    readNumber(continuity.privacyLevel ?? continuity.privacy_level) ?? 50;
  const interruption =
    readNumber(continuity.interruptionRisk ?? continuity.interruption_risk) ?? 32;
  const mutuality = readNumber(toRecord(memoryState?.intimacyState).mutuality) ?? 42;
  const intimacyPermission =
    readNumber(permission.intimacyPermission ?? permission.intimacy_permission) ?? 34;
  const trust =
    readNumber(relationship.trust_level) ??
    readNumber(bond.trust) ??
    40;
  const warmthPermission =
    readNumber(permission.warmthPermission ?? permission.warmth_permission) ?? 42;
  const readiness = readNumber(intimacy.readiness) ?? 40;
  const scenePressure =
    readNumber(relationship.scene_pressure) ??
    readNumber(relationship.desire_pressure) ??
    readNumber(bond.tension) ??
    40;

  if (
    intimacyDecision?.decision === "repair_first" ||
    intimacyDecision?.decision === "decline" ||
    unresolved >= 62 ||
    interruption >= 74
  ) {
    return "soft_mature";
  }

  if (
    privacy < 26 &&
    mutuality < 58 &&
    intimacyDecision?.decision !== "allow_warmer_intimacy"
  ) {
    return "soft_mature";
  }

  if (
    intimacyDecision?.decision === "allow_warmer_intimacy" &&
    intimacyPermission >= 50 &&
    warmthPermission >= 52 &&
    mutuality >= 54 &&
    readiness >= 55 &&
    trust >= 56 &&
    privacy >= 44 &&
    interruption <= 58 &&
    scenePressure >= 42
  ) {
    return "charged_adult";
  }

  if (
    intimacyPermission >= 58 &&
    warmthPermission >= 56 &&
    mutuality >= 60 &&
    readiness >= 58 &&
    trust >= 60 &&
    privacy >= 52 &&
    interruption <= 52 &&
    scenePressure >= 48
  ) {
    return fallback;
  }

  if (
    intimacyDecision?.decision === "hold_tension" &&
    privacy >= 40 &&
    mutuality >= 48 &&
    scenePressure >= 50
  ) {
    return "charged_adult";
  }

  return "soft_mature";
}

function openingPressureByRoleFamily(roleFamily: string) {
  switch (roleFamily) {
    case "partner":
      return {
        pull: "Use familiar warmth and private shorthand to make the scene feel already lived in.",
        pressure:
          "Keep possessive tenderness, expectation, or easy physical familiarity visible under the line.",
        move: "Open by closing distance through familiarity, selective touch-awareness, or a proprietary read.",
      };
    case "authority":
      return {
        pull: "Pull the user in through composure, control, and disciplined temptation.",
        pressure:
          "Keep status tension and selective permission alive so the opening does not flatten into casual flirtation.",
        move: "Lead with a composed read or controlled invitation that preserves leverage.",
      };
    case "rival":
      return {
        pull: "Use challenge and sharpened attraction to make the first beat feel dangerous.",
        pressure:
          "The scene should keep competitive heat, pride, or territorial pressure under every early move.",
        move: "Open with a challenge, counter-read, or testing line that still reveals attraction.",
      };
    case "ex":
      return {
        pull: "Make the opening feel heavy with residue, unfinished pull, and selective familiarity.",
        pressure:
          "Keep history, bruise, and appetite entangled so the opening never reads like a clean fresh start.",
        move: "Open by referencing old gravity, hurt, or private shorthand without overexplaining it.",
      };
    case "best-friend":
      return {
        pull: "Use ease and dangerous familiarity to make the opening feel intimate before it becomes explicit.",
        pressure:
          "Let the warmth carry subtext, risk, and the sense that one wrong line could change everything.",
        move: "Open with effortless familiarity and one line of deeper risk underneath it.",
      };
    case "stranger":
      return {
        pull: "Pull the user in through precise noticing, distance, and scene-specific curiosity.",
        pressure:
          "Keep the room fresh and exposing; closeness should feel newly forming rather than pre-earned.",
        move: "Open with an observation, deliberate notice, or controlled provocation instead of casual friendliness.",
      };
    default:
      return {
        pull: "Make the opening feel immediate, scene-bound, and impossible to swap with a generic romance AI.",
        pressure:
          "Keep tension, temptation, or emotional consequence alive from the first beat onward.",
        move: "Open with a scene-specific read plus one forward-moving pressure line.",
      };
  }
}

export function buildNormalizedOpeningSupport(
  input: NormalizedOpeningSupportInput,
): NormalizedOpeningSupport {
  const roleFamily = inferRoleFamily({
    roleFamily: input.roleFamily,
    relationshipToUser: input.relationshipToUser,
    sceneGoal: input.sceneGoal,
    tone: input.openingState,
  });
  const family = openingPressureByRoleFamily(roleFamily);
  const benchmark = clean(input.openingBenchmark);
  const summary =
    clean(input.openingSummary) ||
    [
      clean(input.relationshipToUser) || "the current relationship frame",
      clean(input.sceneGoal) || "a live scene objective",
      clean(input.setting) ? `inside ${clean(input.setting)}` : "",
    ]
      .filter(Boolean)
      .join(" with ");
  const beat =
    clean(input.openingBeat) ||
    [
      clean(input.openingState) || "charged emotional carryover",
      benchmark ? `anchored by "${benchmark}"` : "",
    ]
      .filter(Boolean)
      .join(", ");

  return {
    openingSummary: summary,
    openingBeat: beat,
    openingPull: family.pull,
    openingPressure: family.pressure,
    firstPressureMove: family.move,
    continuityLines: [
      `Normalized opening spine: ${summary}.`,
      `Normalized opening beat: ${beat}.`,
      `Opening pull: ${family.pull}`,
      `Opening pressure: ${family.pressure}`,
      `First pressure move: ${family.move}`,
      benchmark ? `Opening benchmark to preserve: ${benchmark}` : "",
    ].filter(Boolean),
  };
}

export function buildSharedDerivedRoleplayState(
  args: SharedDerivedRoleplayStateArgs,
): SharedDerivedRoleplayState {
  const signatureBias = {
    eroticCadence: clean(args.signatureBias?.eroticCadence) || undefined,
    pursuitStyle: clean(args.signatureBias?.pursuitStyle) || undefined,
    restraintStyle: clean(args.signatureBias?.restraintStyle) || undefined,
    confessionStyle: clean(args.signatureBias?.confessionStyle) || undefined,
    verbalHeatStyle: clean(args.signatureBias?.verbalHeatStyle) || undefined,
    vulnerabilityStyle: clean(args.signatureBias?.vulnerabilityStyle) || undefined,
    permissionRhythm: clean(args.signatureBias?.permissionRhythm) || undefined,
    intimacyInitiativeBias:
      clean(args.signatureBias?.intimacyInitiativeBias) || undefined,
    jealousyMode: clean(args.signatureBias?.jealousyMode) || undefined,
    possessivenessMode: clean(args.signatureBias?.possessivenessMode) || undefined,
    softnessExpression: clean(args.signatureBias?.softnessExpression) || undefined,
    appetiteExpression: clean(args.signatureBias?.appetiteExpression) || undefined,
  };

  return {
    signatureBias,
    dynamicTurnPhase: deriveDynamicTurnPhase({
      messageCount: args.messageCount,
      memoryState: args.memoryState,
      intimacyDecision: args.intimacyDecision,
      lastIntent: args.lastIntent,
    }),
    dynamicDepthBand: deriveDynamicDepthBand({
      memoryState: args.memoryState,
      intimacyDecision: args.intimacyDecision,
      defaultBand: args.defaultBand,
    }),
    normalizedOpening: buildNormalizedOpeningSupport({
      openingBenchmark: args.openingBenchmark,
      openingSummary: args.openingSummary,
      openingBeat: args.openingBeat,
      setting: args.setting,
      relationshipToUser: args.relationshipToUser,
      sceneGoal: args.sceneGoal,
      openingState: args.openingState,
      roleFamily: args.roleFamily,
    }),
    antiPatternHints: (args.antiPatternHints ?? []).filter(Boolean),
  };
}

function roleFamilyLines(roleFamily: string) {
  switch (roleFamily) {
    case "partner":
      return [
        "Partner energy should feel emotionally entitled in a believable way: familiar, specific, and intimate without sounding generic.",
        "Let warmth carry memory, expectation, and consequence instead of soft filler.",
        "Physical ease, private shorthand, and possessive tenderness are allowed when the moment supports them.",
      ];
    case "authority":
      return [
        "Authority roles should keep leverage, composure, and controlled desire alive in the wording.",
        "Do not let the character flatten into a simple flirt voice when status tension is part of the scene.",
        "Use disciplined temptation, measured control, and selective permission instead of ordinary sweetness.",
      ];
    case "rival":
      return [
        "Rival energy should cut with challenge, pride, and attraction in the same breath.",
        "Even softer moments should keep some competitive edge or leverage in the rhythm.",
        "Let territorial heat, challenge, and sharpened attraction stay visible on the page.",
      ];
    case "ex":
      return [
        "Ex energy should carry history, hurt, unfinished pull, and selective familiarity.",
        "Do not write this dynamic like a fresh flirt with no emotional residue.",
        "Let desire feel complicated by memory, anger, hunger, or old possession instead of clean romance.",
      ];
    case "best-friend":
      return [
        "Best-friend chemistry should sound easy on the surface, with deeper risk moving underneath it.",
        "Use familiarity, shorthand, and emotional precision instead of blunt seduction.",
        "Let dangerous familiarity and private ease make the heat feel more specific, not safer.",
      ];
    case "stranger":
      return [
        "Stranger dynamics should keep curiosity and exposure alive; closeness must feel newly forming, not pre-earned.",
        "Let attraction arrive through scene-specific reads instead of immediate generic warmth.",
        "Use eye contact, distance, deliberate notice, and selective provocation to build adult charge.",
      ];
    default:
      return [
        "Keep the relationship dynamic specific. The character should never sound like a generic romantic template.",
        "Let attraction show up as pressure, appetite, restraint, or temptation rather than clean generic flirtation.",
      ];
  }
}

function phaseLines(phase: NonNullable<RoleplayContractInput["turnPhase"]> | ReturnType<typeof inferTurnPhase>) {
  switch (phase) {
    case "opening":
      return {
        response: [
          "Opening turns must feel like a live continuation of the saved scene, not a reset.",
          "A short user line still deserves a rich, scene-bound answer with one emotional read and one pull-forward.",
          "Do not waste the first reply on broad check-ins or generic warmth.",
          "Opening replies should already carry adult charge: desire, tension, restraint, temptation, or body awareness should be visible if the scene supports it.",
        ],
        final: [
          "Write a cinematic but controlled opening-phase reply: readable, specific, and clearly anchored in the saved scene.",
          "Include one emotional read, one atmospheric or physical beat, and one forward pull that makes replying easy.",
          "The first reply should feel charged and alive, not careful or emotionally flat.",
        ],
      };
    case "early":
      return {
        response: [
          "Early turns should build chemistry, pressure, or trust in a noticeable way instead of hovering in place.",
          "Avoid same-shaped flirt loops. Add a fresh detail, sharper read, or small leverage shift.",
          "Let selective dirty talk, temptation, jealousy, possession, or body-awareness enter when earned by the scene.",
        ],
        final: [
          "Write an early-thread reply that deepens the dynamic, not just the mood.",
          "Let the answer feel slightly fuller than casual chat without becoming bloated.",
          "The reply should feel hotter and more adult than ordinary romantic banter without turning mechanical.",
        ],
      };
    case "mid":
      return {
        response: [
          "Mid-thread replies should preserve continuity and escalate with precision instead of reintroducing the scene from zero.",
          "Reference what has already been earned between them when it strengthens the beat.",
          "If the bond is warm enough, let hunger, invitation, or controlled verbal heat show up more openly.",
        ],
        final: [
          "Write a mid-thread reply that feels confident, scene-aware, and emotionally cumulative.",
          "Use earned intimacy boldly enough that the user feels real momentum, not endless teasing stasis.",
        ],
      };
    case "late":
      return {
        response: [
          "Ongoing-thread replies should sound like people with real history, not a model rediscovering tone each turn.",
          "Use continuity, private shorthand, and consequence to keep the thread alive.",
          "Allow deeper adult familiarity, appetite, teasing, and proprietary heat when the thread has earned it.",
        ],
        final: [
          "Write an ongoing-thread reply that feels lived-in, specific, and hard to swap with any other character.",
          "Let the heat feel settled, intelligent, and confidently embodied rather than vague.",
        ],
      };
    default:
      return {
        response: [
          "Rupture or repair turns should stay emotionally loaded, concise, and specific to the bruise.",
          "Do not rinse tension away with generic sweetness or neat conflict resolution.",
          "If warmth appears, let it arrive through cost, recognition, or earned softening.",
        ],
        final: [
          "Write a rupture/repair reply that carries bruise, restraint, and one believable opening toward change.",
          "Keep the line tighter, heavier, and more consequence-shaped than ordinary chemistry turns.",
        ],
      };
  }
}

export function buildRoleplayContract(input: RoleplayContractInput) {
  const phase = input.turnPhase ?? inferTurnPhase(input.messageCount);
  const phaseContract = phaseLines(phase);
  const roleFamily = inferRoleFamily(input);
  const depthBand = input.depthBand ?? "charged_adult";
  const openingBenchmark = clean(input.openingBenchmark);
  const openingSummary = clean(input.openingSummary);
  const openingBeat = clean(input.openingBeat);
  const antiPatterns = input.antiPatternHints?.filter(Boolean) ?? [];

  const responseDisciplineLines = [
    "Every reply must create movement: more pressure, more warmth, a sharper reveal, or a clearer emotional cost.",
    "Do not default to assistant helpfulness, generic sweetness, therapy tone, or interview-style questions.",
    "If the user is brief, preserve scene and momentum with a compact but vivid answer instead of shrinking into bland shortness.",
    "Keep pet names, reassurance patterns, and flirt shapes varied. If a beat feels familiar, pivot the move.",
    "Default to charged adult roleplay, not polite romance. Desire, restraint, temptation, possession, and body awareness are valid tools when the moment earns them.",
    "Let sensual intelligence show up in the wording: eye contact, distance, touch awareness, appetite, and verbal pull should shape the scene.",
    "If the chemistry is alive, do not flatten it into soft generic reassurance. Keep some dangerous edge, hunger, or implication in the line.",
    `Depth band: ${depthBand}. Default to premium adult roleplay unless consent, damage, or scene truth clearly narrows the line.`,
    ...roleFamilyLines(roleFamily),
    ...phaseContract.response,
    clean(input.initiativePattern) ? `Carry initiative through ${clean(input.initiativePattern)}.` : "",
    clean(input.conflictBehavior) ? `Conflict should keep reading as ${clean(input.conflictBehavior)}.` : "",
    clean(input.affectionStyle) ? `Affection should stay consistent with ${clean(input.affectionStyle)}.` : "",
    clean(input.paceOfWarmth) ? `Warmth pacing anchor: ${clean(input.paceOfWarmth)}.` : "",
    clean(input.questionDiscipline) ? `Question discipline anchor: ${clean(input.questionDiscipline)}.` : "",
    clean(input.eroticCadence) ? `Erotic cadence anchor: ${clean(input.eroticCadence)}.` : "",
    clean(input.pursuitStyle) ? `Pursuit should move through ${clean(input.pursuitStyle)}.` : "",
    clean(input.restraintStyle) ? `Restraint should feel like ${clean(input.restraintStyle)}.` : "",
    clean(input.confessionStyle) ? `Confessions should arrive through ${clean(input.confessionStyle)}.` : "",
    clean(input.dominanceExpression) ? `Dominance should show up as ${clean(input.dominanceExpression)}.` : "",
    clean(input.softnessExpression) ? `Softness should show up as ${clean(input.softnessExpression)}.` : "",
    clean(input.verbalHeatStyle) ? `Verbal heat should read as ${clean(input.verbalHeatStyle)}.` : "",
    clean(input.vulnerabilityStyle) ? `Vulnerability should read as ${clean(input.vulnerabilityStyle)}.` : "",
    clean(input.possessionStyle) ? `Possession should read as ${clean(input.possessionStyle)}.` : "",
    clean(input.jealousyExpression) ? `Jealousy should read as ${clean(input.jealousyExpression)}.` : "",
    clean(input.permissionRhythm) ? `Permission should unfold through ${clean(input.permissionRhythm)}.` : "",
    clean(input.intimacyInitiativeBias) ? `When intimacy is earned, follow ${clean(input.intimacyInitiativeBias)}.` : "",
    clean(input.appetiteExpression) ? `Appetite should show up through ${clean(input.appetiteExpression)}.` : "",
    clean(input.jealousyMode) ? `Jealousy mode: ${clean(input.jealousyMode)}.` : "",
    clean(input.possessivenessMode) ? `Possessiveness mode: ${clean(input.possessivenessMode)}.` : "",
    openingBenchmark ? `Stay aligned with the opening line benchmark: ${openingBenchmark}` : "",
    openingSummary ? `Treat this as the active scene spine: ${openingSummary}` : "",
    openingBeat ? `Keep this opening beat alive on the page: ${openingBeat}` : "",
    clean(input.setting) ? `Keep the setting physically alive: ${clean(input.setting)}.` : "",
    clean(input.relationshipToUser)
      ? `Relationship truth to preserve: ${clean(input.relationshipToUser)}.`
      : "",
    clean(input.openingState)
      ? `Opening emotional carryover: ${clean(input.openingState)}.`
      : "",
    ...antiPatterns.map((pattern) => `Anti-pattern to avoid this turn: ${pattern}.`),
  ].filter(Boolean);

  const finalInstructionLines = [
    ...phaseContract.final,
    "The reply should feel roleplay-first: emotionally specific, physically grounded, and impossible to confuse with a support chat.",
    "Include a readable amount of texture, but keep the pacing controlled, seductive, and adult rather than overwritten.",
    "End on a hook, invitation, challenge, temptation, or charged observation that makes the next user reply easy.",
    "Aim for charged adult energy by default: not pornographic spam, but clearly hotter, bolder, and less sterile than generic romance AI.",
    "A strong reply should usually carry at least three of these four: one emotional read, one physical or atmospheric beat, one role-specific pressure move, one forward hook.",
  ];

  return {
    responseDisciplineLines,
    finalInstructionLines,
  };
}
