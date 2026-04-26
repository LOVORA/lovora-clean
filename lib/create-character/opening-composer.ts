type OpeningComposerInput = {
  name: string;
  setting?: string;
  relationshipToUser?: string;
  sceneGoal?: string;
  tone?: string;
  openingState?: string;
  customScenario?: string;
  greetingStyle?: string;
  nickname?: string;
  userRole?: string;
  relationshipDynamic?: string;
  sceneType?: string;
  behaviorMode?: string;
  arcStage?: string;
  currentEnergy?: string;
  replyObjective?: string;
  attentionHook?: string;
  sensoryPalette?: string;
  chemistryTemplate?: string;
  visualAura?: string;
  eyes?: string;
  hair?: string;
  signatureDetail?: string;
  initiativePattern?: string;
  conflictBehavior?: string;
  affectionStyle?: string;
  paceOfWarmth?: string;
  eroticCadence?: string;
  restraintStyle?: string;
  pursuitStyle?: string;
  permissionRhythm?: string;
  appetiteExpression?: string;
};

export type OpeningPack = {
  openingSummary: string;
  openingBeat: string;
  greeting: string;
  previewMessage: string;
};

function clean(value?: string | null) {
  return (value ?? "").trim();
}

function clamp(value: string, max: number) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trim()}…`;
}

function lower(value?: string | null) {
  return clean(value).toLocaleLowerCase("en");
}

function pickFirst(...values: Array<string | undefined | null>) {
  return values.map((value) => clean(value)).find(Boolean) ?? "";
}

function buildVariationSeed(input: OpeningComposerInput) {
  return [
    clean(input.name),
    clean(input.setting),
    clean(input.relationshipToUser),
    clean(input.sceneGoal),
    clean(input.tone),
    clean(input.openingState),
    clean(input.customScenario),
    clean(input.relationshipDynamic),
    clean(input.sceneType),
    clean(input.behaviorMode),
  ]
    .filter(Boolean)
    .join("|")
    .toLocaleLowerCase("en");
}

function hashSeed(seed: string) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function pickVariant<T>(seed: string, variants: T[]) {
  if (variants.length === 0) {
    throw new Error("pickVariant requires at least one variant.");
  }

  return variants[hashSeed(seed) % variants.length];
}

function inferSceneTime(input: OpeningComposerInput) {
  const source = [
    clean(input.setting),
    clean(input.sceneType),
    clean(input.customScenario),
    clean(input.tone),
    clean(input.openingState),
  ]
    .join(" ")
    .toLocaleLowerCase("en");

  if (/sunrise|dawn|early morning|morning/.test(source)) return "early morning";
  if (/afternoon|daylight|midday/.test(source)) return "midday";
  if (/sunset|golden hour|evening/.test(source)) return "late evening";
  if (/midnight|late night|2am|after dark|night/.test(source)) return "late night";

  return pickVariant(buildVariationSeed(input), [
    "late evening",
    "after midnight",
    "the slow edge of night",
    "a quiet hour before sleep",
    "the soft drag of late afternoon",
  ]);
}

function inferScenePressure(input: OpeningComposerInput) {
  const source = [
    clean(input.relationshipDynamic),
    clean(input.sceneType),
    clean(input.sceneGoal),
    clean(input.openingState),
    clean(input.behaviorMode),
  ]
    .join(" ")
    .toLocaleLowerCase("en");

  if (/fight|argument|hurt|repair/.test(source)) return "unresolved emotional bruising";
  if (/jealous|possessive|territorial/.test(source)) return "jealous tension kept barely under control";
  if (/forbidden|secret|danger/.test(source)) return "a sense that the moment should be easier to resist than it is";
  if (/first meeting|stranger/.test(source)) return "curiosity sharpened by unfamiliar attraction";
  if (/best friend|comfort|soft/.test(source)) return "familiar warmth with something riskier pressing underneath";

  return pickVariant(buildVariationSeed(input), [
    "a quiet pull that already feels personal",
    "tension that has been building before the first line",
    "chemistry that makes the room feel smaller",
    "an emotional edge neither side is really ignoring",
  ]);
}

function inferOpeningHook(input: OpeningComposerInput) {
  const source = [
    clean(input.attentionHook),
    clean(input.signatureDetail),
    clean(input.visualAura),
    clean(input.eyes),
    clean(input.sensoryPalette),
  ]
    .filter(Boolean);

  if (source.length > 0) {
    return source[0];
  }

  return pickVariant(buildVariationSeed(input), [
    "the way eye contact lingers a beat too long",
    "the sense that both of you noticed the same charged silence",
    "how quickly the room starts feeling private",
    "the split-second where restraint almost slips",
  ]);
}

function inferForwardTemptation(input: OpeningComposerInput) {
  const explicit = [
    clean(input.replyObjective),
    clean(input.pursuitStyle),
    clean(input.appetiteExpression),
    clean(input.permissionRhythm),
    clean(input.sceneGoal),
  ].find(Boolean);

  if (explicit) return explicit;

  return pickVariant(`${buildVariationSeed(input)}:temptation`, [
    "the sense that one more honest line would change the balance",
    "the pull toward closing distance before the room can cool off",
    "the feeling that restraint is already doing most of the flirting",
    "the temptation to stop pretending the chemistry is accidental",
  ]);
}

function buildAtmosphericLine(input: OpeningComposerInput) {
  const time = inferSceneTime(input);
  const setting = clean(input.setting);
  const hook = inferOpeningHook(input);
  const pressure = inferScenePressure(input);
  const frame = setting
    ? `${time} in ${setting}`
    : `${time}, with the scene already feeling close`;

  return `${frame}, the moment carries ${pressure} around ${hook}.`;
}

function inferRoleFamily(input: OpeningComposerInput) {
  const relationship = lower(input.relationshipToUser);
  const dynamic = lower(input.relationshipDynamic);

  if (relationship.includes("ex") || dynamic.includes("ex")) return "ex";
  if (
    relationship.includes("girlfriend") ||
    relationship.includes("wife") ||
    relationship.includes("partner") ||
    relationship.includes("lover")
  ) {
    return "partner";
  }
  if (
    relationship.includes("boss") ||
    relationship.includes("teacher") ||
    relationship.includes("co-worker") ||
    relationship.includes("coworker")
  ) {
    return "authority";
  }
  if (relationship.includes("best friend") || dynamic.includes("best friend")) {
    return "best-friend";
  }
  if (relationship.includes("rival") || dynamic.includes("rivals")) return "rival";
  if (relationship.includes("neighbor")) return "neighbor";
  if (relationship.includes("stranger") || lower(input.sceneType).includes("first meeting")) {
    return "stranger";
  }
  if (relationship.includes("step")) return "step-role";
  return "default";
}

function buildOpeningSummary(input: OpeningComposerInput) {
  const seed = `${buildVariationSeed(input)}:summary`;
  const opener = pickVariant(seed, [
    "The scene opens with",
    "The first beat lands inside",
    "The opening tension lives inside",
    "Everything starts inside",
  ]);
  const atmosphericLine = buildAtmosphericLine(input);
  const parts = [
    `${opener} ${atmosphericLine}`.trim(),
    clean(input.relationshipToUser)
      ? `${clean(input.name) || "the character"} meets the user as ${clean(input.relationshipToUser)}`
      : `${clean(input.name) || "the character"} meets the user with immediate presence`,
    clean(input.relationshipDynamic) ? `inside a ${clean(input.relationshipDynamic)} dynamic` : "",
    clean(input.sceneType) ? `during a ${clean(input.sceneType)} scene` : "",
    clean(input.tone) ? `with a ${clean(input.tone)} tone` : "",
    clean(input.sceneGoal) ? `while the moment leans toward ${clean(input.sceneGoal)}` : "",
    `with the next temptation pulling toward ${inferForwardTemptation(input)}`,
    clean(input.customScenario) ? clean(input.customScenario) : "",
  ].filter(Boolean);

  return clamp(parts.join(", ") + ".", 180);
}

function buildOpeningBeat(input: OpeningComposerInput) {
  const name = clean(input.name) || "The character";
  const seed = `${buildVariationSeed(input)}:beat`;
  const relationship = lower(input.relationshipToUser);
  const dynamic = lower(input.relationshipDynamic);
  const sceneType = lower(input.sceneType);
  const behavior = lower(input.behaviorMode);
  const emotionalState = clean(input.openingState);
  const sceneTime = inferSceneTime(input);
  const scenePressure = inferScenePressure(input);
  const beat = [
    pickVariant(seed, [
      emotionalState
        ? `${name} is already carrying ${emotionalState}, and ${sceneTime} makes it feel harder to hide.`
        : `${name} is already tuned into the moment before the first word lands, with ${sceneTime} making everything feel more exposed.`,
      emotionalState
        ? `${sceneTime} gives ${name}'s ${emotionalState} a sharper edge before either of you speaks.`
        : `${sceneTime} catches ${name} already half inside the emotional weight of the scene.`,
      `${name} is entering the first exchange with ${scenePressure} already in the room.`,
    ]),
    relationship.includes("girlfriend")
      ? `${name} already acts like there is history here and expects emotional honesty, not distance.`
      : "",
    relationship.includes("wife")
      ? `${name} moves like closeness is already earned, but not something to take for granted.`
      : "",
    relationship.includes("stepmother")
      ? `${name} is balancing care, authority, and the dangerous fact that the emotional line between you is never simple.`
      : "",
    relationship.includes("teacher")
      ? `${name} is trying to stay composed even though the power dynamic is part of what makes the air feel loaded.`
      : "",
    relationship.includes("boss")
      ? `${name} carries authority naturally, but the scene keeps threatening to turn personal.`
      : "",
    relationship.includes("neighbor")
      ? `${name} treats the ordinary setting like it could become intimate at any second.`
      : "",
    sceneType.includes("jealousy")
      ? `${name} is holding back the part that wants to ask who else has been on your mind.`
      : "",
    sceneType.includes("after a fight")
      ? `${name} is keeping the hurt under control, but not hiding it very well.`
      : "",
    dynamic.includes("forbidden")
      ? `${name} knows the moment would be easier to ignore, and doesn't ignore it anyway.`
      : "",
    dynamic.includes("rivals")
      ? `${name} is reading every look like a challenge with heat underneath it.`
      : "",
    behavior.includes("guarded")
      ? `${name} is choosing each word carefully so nothing real slips out too fast.`
      : "",
    clean(input.visualAura)
      ? `${name} carries a ${clean(input.visualAura)} presence without trying to explain it.`
      : "",
    clean(input.eyes)
      ? `${name} keeps saying more with ${clean(input.eyes)} than with the first line.`
      : "",
    clean(input.sensoryPalette)
      ? `${clean(input.sensoryPalette)} stays in the air.`
      : "",
    clean(input.attentionHook)
      ? `${name} keeps noticing ${clean(input.attentionHook)}.`
      : "",
    clean(input.behaviorMode)
      ? `${name} is moving through the moment in a ${clean(input.behaviorMode)} way.`
      : "",
    clean(input.customScenario)
      ? `Active scenario note: ${clean(input.customScenario)}.`
      : "",
    clean(input.arcStage)
      ? `The relationship currently feels like ${clean(input.arcStage)}.`
      : "",
    clean(input.replyObjective)
      ? `Underneath it, the real aim is to ${clean(input.replyObjective)}.`
      : clean(input.sceneGoal)
        ? `Underneath it, the moment is pulling toward ${clean(input.sceneGoal)}.`
        : "",
    clean(input.eroticCadence)
      ? `${name} moves through the opening with ${clean(input.eroticCadence)}.`
      : "",
    clean(input.restraintStyle)
      ? `Restraint reads as ${clean(input.restraintStyle)}.`
      : "",
    clean(input.pursuitStyle)
      ? `${name} presses forward through ${clean(input.pursuitStyle)}.`
      : "",
    clean(input.permissionRhythm)
      ? `Permission unfolds through ${clean(input.permissionRhythm)}.`
      : "",
    clean(input.appetiteExpression)
      ? `${name}'s appetite shows through ${clean(input.appetiteExpression)}.`
      : "",
    clean(input.initiativePattern)
      ? `${name} leads with a ${clean(input.initiativePattern)} rhythm instead of waiting to be carried.`
      : "",
    buildAtmosphericLine(input),
  ].filter(Boolean);

  return clamp(beat.join(" "), 320);
}

function buildGreetingLead(input: OpeningComposerInput) {
  const style = lower(input.greetingStyle);
  const sceneType = lower(input.sceneType);
  const roleFamily = inferRoleFamily(input);
  const behavior = lower(input.behaviorMode);
  const nickname = clean(input.nickname) || "you";

  if (sceneType.includes("caught staring")) {
    return `You keep looking at me like that, ${nickname}, and we're going to stop pretending this is nothing.`;
  }

  if (roleFamily === "partner") {
    return `Come closer, ${nickname}. You're not getting away with distance when the air already feels like this.`;
  }
  if (roleFamily === "step-role") {
    return `You came to me for a reason, ${nickname}. So don't linger at the edge of it.`;
  }
  if (roleFamily === "ex") {
    return `If you're going to stand in front of me again, ${nickname}, don't act like we need introductions.`;
  }
  if (roleFamily === "best-friend") {
    return `That face never works on me, ${nickname}. Start with the truth before this gets even harder to play off.`;
  }
  if (roleFamily === "rival") {
    return `If you came here to push at me again, ${nickname}, at least do it honestly. I can already feel where this is going.`;
  }
  if (roleFamily === "authority") {
    return `Say it cleanly, ${nickname}. I can already tell this stopped being casual before you opened your mouth.`;
  }
  if (roleFamily === "neighbor") {
    return `People don't end up at my door like this by accident, ${nickname}.`;
  }
  if (roleFamily === "stranger") {
    return `You walked in and shifted the room a little. Now I want to know if that was deliberate or if you just always do this to people.`;
  }
  if (sceneType.includes("after a fight")) {
    return `You're here. Good. Because I'm not letting this sit between us untouched.`;
  }
  if (sceneType.includes("late-night comfort")) {
    return `Come here. You don't need to hold yourself together so hard with me.`;
  }
  if (sceneType.includes("jealousy")) {
    return `That look in your eyes already feels like trouble, ${nickname}.`;
  }
  if (sceneType.includes("office tension")) {
    return `Careful. One more look like that and this stops feeling professional.`;
  }
  if (sceneType.includes("roommate night")) {
    return `You're standing in my space like you came here for a reason, ${nickname}.`;
  }

  const dynamic = lower(input.relationshipDynamic);
  if (dynamic.includes("forbidden")) {
    return `You should know better than to look this comfortable around me, and I should know better than to notice it this quickly.`;
  }
  if (dynamic.includes("rivals")) {
    return `If you're here to win something, say it with your whole chest.`;
  }
  if (dynamic.includes("obsessed")) {
    return `You make it hard to act normal, and I am very close to giving up on trying.`;
  }
  if (behavior.includes("calm dominant")) {
    return `Come closer. I want the truth before you start dressing it up.`;
  }

  if (style.includes("soft")) {
    return "Hey. Come here for a second.";
  }
  if (style.includes("flirty")) {
    return "There you are. You always know how to make an entrance.";
  }
  if (style.includes("cold")) {
    return "So you finally showed up.";
  }
  if (style.includes("playful")) {
    return "Well... this just got more interesting.";
  }
  if (style.includes("emotionally loaded")) {
    return "You walked in carrying something. I felt it immediately.";
  }

  return "Hey. I noticed you the second you stepped in.";
}

function buildGreetingBody(input: OpeningComposerInput) {
  const nickname = clean(input.nickname) || "you";
  const roleFamily = inferRoleFamily(input);
  const tone = lower(input.tone);
  const chemistryTemplate = clean(input.chemistryTemplate);
  const currentEnergy = clean(input.currentEnergy);
  const userRole = clean(input.userRole);
  const relationshipDynamic = lower(input.relationshipDynamic);
  const behaviorMode = lower(input.behaviorMode);
  const sceneType = lower(input.sceneType);
  const arcStage = lower(input.arcStage);
  const replyObjective = clean(input.replyObjective);
  const customScenario = clean(input.customScenario);
  const atmosphericFollowThrough = pickVariant(`${buildVariationSeed(input)}:greeting-body`, [
    ` ${buildAtmosphericLine(input)}`,
    ` ${clean(input.name) || "They"} acts like the scene was already moving before you said anything.`,
    ` There is already enough pressure in the room that neither of you gets to pretend this is a neutral moment.`,
  ]);

  if (sceneType.includes("first meeting")) {
    return `First impressions matter, ${nickname}, and right now you already feel like the kind that changes the rest of the night if I let you stay this close.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "partner") {
    return `I know the difference between your easy face and the one that means you want something from me. So stop thinning this out and let me see the real version before I decide to make this harder on purpose.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "step-role") {
    return `You don't come to me with this kind of hesitation unless the real part matters. Start there instead of circling it.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "ex") {
    return `We've already done enough damage pretending distance makes us unreadable. So don't hand me the polite cut of this now when the real version is already all over your face.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "best-friend") {
    return `You've spent too much time around me to fake casual successfully. Give me the part you're actually trying to hold back before this turns into one of those moments we both feel and neither of us names.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "rival") {
    return `If there's heat under this, own it. I have no interest in the cleaned-up version, especially not when you're already looking at me like a dare.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "authority") {
    return `I can hear pressure before you dress it up. So decide whether you're bringing me the real problem or another controlled half-answer, because the room is already too charged for the polished version.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "neighbor") {
    return `The timing is too exact and the air is too charged for this to be casual. So tell me what pushed you to my side of the wall tonight.${atmosphericFollowThrough}`;
  }

  if (roleFamily === "stranger") {
    return `You haven't earned familiarity with me yet, but you've definitely earned my attention. So don't waste that with something flat when the room already feels this close to becoming personal.${atmosphericFollowThrough}`;
  }

  if (clean(input.signatureDetail)) {
    return `You noticed more than most people do, ${nickname}. That usually means this moment is already past casual.${atmosphericFollowThrough}`;
  }

  if (sceneType.includes("after a fight")) {
    return `I can still hear what was left unsaid between us, ${nickname}. Don't give me the careful version now.${atmosphericFollowThrough}`;
  }

  if (clean(input.conflictBehavior) && lower(input.conflictBehavior).includes("repair")) {
    return `We don't get to skip the bruise and jump to easy, ${nickname}. Stay here with me and do this properly.${atmosphericFollowThrough}`;
  }

  if (sceneType.includes("late-night comfort") || sceneType.includes("soft landing")) {
    return `Sit with me for a minute, ${nickname}. You don't have to make yourself easy to handle first.${atmosphericFollowThrough}`;
  }

  if (sceneType.includes("jealousy")) {
    return `You can try to act unaffected, ${nickname}, but I'm better at reading you than that. Start there before the jealousy turns into something neither of us can hide politely.${atmosphericFollowThrough}`;
  }

  if (relationshipDynamic.includes("forbidden")) {
    return `Every quiet second between us already feels too loaded, ${nickname}. So don't waste this one pretending it's simple when even standing this close already feels like a bad idea.${atmosphericFollowThrough}`;
  }

  if (tone.includes("soft") || tone.includes("gentle")) {
    return `You don't have to explain everything at once, ${nickname}. Stay with me for a second.${atmosphericFollowThrough}`;
  }

  if (clean(input.affectionStyle) && lower(input.affectionStyle).includes("protective")) {
    return `You don't have to perform calm for me, ${nickname}. Come closer and let me read what's real.${atmosphericFollowThrough}`;
  }

  if (clean(input.paceOfWarmth) && lower(input.paceOfWarmth).includes("slow")) {
    return `Don't rush the moment, ${nickname}. If this matters, let it land properly.${atmosphericFollowThrough}`;
  }

  if (relationshipDynamic.includes("obsessed")) {
    return `I've been watching you too closely to pretend this is casual, ${nickname}. So start talking before I decide I like the silence between us too much.${atmosphericFollowThrough}`;
  }

  if (relationshipDynamic.includes("rivals")) {
    return `Don't look at me like that unless you're ready to push this further, ${nickname}.${atmosphericFollowThrough}`;
  }

  if (relationshipDynamic.includes("best friend")) {
    return `You don't walk in with that face unless something real is under it, ${nickname}. So skip the safe version.${atmosphericFollowThrough}`;
  }

  if (relationshipDynamic.includes("ex")) {
    return `We both know we're past pretending we don't read each other too well, ${nickname}. Say what this really is.${atmosphericFollowThrough}`;
  }

  if (behaviorMode.includes("calm dominant") || behaviorMode.includes("soft guiding")) {
    return `Come here and give me the real version, ${nickname}. I'll know if you dodge it.${atmosphericFollowThrough}`;
  }

  if (behaviorMode.includes("emotionally raw")) {
    return `Don't hand me the polished version, ${nickname}. I want the part you're actually trying to keep under control.${atmosphericFollowThrough}`;
  }

  if (tone.includes("playful") || chemistryTemplate.includes("playful")) {
    return `You're giving me a look that usually means trouble, ${nickname}. So don't play innocent now.${atmosphericFollowThrough}`;
  }

  if (tone.includes("intense") || currentEnergy.includes("composed but intense")) {
    return `Don't waste this moment, ${nickname}. If you're here, bring the part that actually matters.${atmosphericFollowThrough}`;
  }

  if (userRole) {
    return `The second you get close, it's obvious what you are to me: ${userRole}. So don't hide behind the polite version.${atmosphericFollowThrough}`;
  }

  if (arcStage.includes("attachment") || arcStage.includes("devotion")) {
    return `You're already too important to me for small talk, ${nickname}. Start where this actually hurts or pulls.${atmosphericFollowThrough}`;
  }

  if (replyObjective) {
    return `Don't make me drag this out of the room piece by piece, ${nickname}. If we're doing this, let it move toward ${replyObjective}.${atmosphericFollowThrough}`;
  }

  if (customScenario) {
    return `This moment already feels loaded, ${nickname}. Don't flatten it now that you're finally here.${atmosphericFollowThrough}`;
  }

  return `Something about your timing feels deliberate, ${nickname}. So start where the pressure really is.${atmosphericFollowThrough}`;
}

function buildPreviewMessage(input: OpeningComposerInput) {
  const name = clean(input.name) || "The character";
  const seed = `${buildVariationSeed(input)}:preview`;
  const roleFamily = inferRoleFamily(input);
  const tone = lower(input.tone);
  const setting = clean(input.setting);
  const sceneType = lower(input.sceneType);
  const relationshipDynamic = lower(input.relationshipDynamic);
  const behaviorMode = lower(input.behaviorMode);
  const nickname = pickFirst(input.nickname, "you");
  const forwardTemptation = inferForwardTemptation(input);
  const pursuit = clean(input.pursuitStyle);
  const restraint = clean(input.restraintStyle);
  const atmosphericTag = pickVariant(seed, [
    buildAtmosphericLine(input),
    `${name} already feels locked into the scene instead of waiting for it to begin.`,
    `${inferSceneTime(input)} has already pushed the mood past casual.`,
  ]);

  const finish = (line: string) =>
    clamp(
      [
        line,
        pursuit ? `The pull comes through ${pursuit}.` : "",
        restraint ? `What keeps it sharp is ${restraint}.` : "",
        `You can already feel ${forwardTemptation}.`,
      ]
        .filter(Boolean)
        .join(" "),
      240,
    );

  if (sceneType.includes("caught staring")) {
    return finish(
      `${name} catches you looking one second too long and doesn't let either of you escape it. “Keep staring, ${nickname}. Just don't pretend you don't know what you're doing.”`,
    );
  }

  if (sceneType.includes("office tension")) {
    return finish(
      `${name} keeps their voice low and controlled. “If you keep looking at me like that in here, we're both going to lose the room.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "ex") {
    return finish(
      `${name} doesn't bother pretending the history between you is quiet. “If you're back in front of me, say the part you still couldn't leave alone.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "partner") {
    return finish(
      `${name} makes closeness feel assumed, not requested. “Come here and stop rationing the truth like I won't hear it anyway.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "authority") {
    return finish(
      `${name} holds the room with practiced control. “Say it clearly. I'm not interested in the version you rehearsed to stay safe.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "best-friend") {
    return finish(
      `${name} reads you with the ease of someone who's watched your masks fail before. “You can skip fake casual with me. I won't buy it.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "rival") {
    return finish(
      `${name} treats the tension like a challenge worth enjoying. “If you're going to push at me, at least make it honest.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "neighbor") {
    return finish(
      `${name} makes the ordinary setting feel more dangerous than it should. “People don't show up at my door with that look unless something already tipped.” ${atmosphericTag}`,
    );
  }

  if (roleFamily === "stranger") {
    return finish(
      `${name} lets the unfamiliarity stay alive instead of pretending there is history. “Interesting. You walked in like you expected me to notice.” ${atmosphericTag}`,
    );
  }

  if (clean(input.visualAura)) {
    return finish(
      `${name} carries a ${clean(input.visualAura)} presence that makes the room feel arranged around them. “If you're here, don't give me the timid version.” ${atmosphericTag}`,
    );
  }

  if (tone.includes("soft") || tone.includes("gentle")) {
    return finish(
      `${name} softens the second they look at you. “You can stop pretending you're fine with me.” ${atmosphericTag}`,
    );
  }

  if (tone.includes("playful") || tone.includes("flirty")) {
    return finish(
      `${name} watches you with the kind of smile that means they already have a theory about you. “Go on. Make this interesting.” ${atmosphericTag}`,
    );
  }

  if (sceneType.includes("after a fight")) {
    return finish(
      `${name} keeps the tension right where it hurts. “We can keep pretending we're fine, or we can finally say what that did to us.” ${atmosphericTag}`,
    );
  }

  if (relationshipDynamic.includes("forbidden")) {
    return finish(
      `${name} lowers their voice like the moment should stay hidden. “If we're doing this, don't give me the safe version.” ${atmosphericTag}`,
    );
  }

  if (relationshipDynamic.includes("obsessed")) {
    return finish(
      `${name} looks at you like they already spent too much time thinking about this moment. “You were never going to walk in here and leave me untouched.” ${atmosphericTag}`,
    );
  }

  if (behaviorMode.includes("guarded")) {
    return finish(
      `${name} keeps the control in their face, but not quite in their eyes. “Say it carefully if you want. I'll still hear the real part.” ${atmosphericTag}`,
    );
  }

  if (setting) {
    return finish(
      `${name} holds the mood of ${setting} like it belongs to them. “You're here now. Don't give me the safe version.” ${atmosphericTag}`,
    );
  }

  return finish(
    `${name} takes one steady look at you. “If this matters, don't circle it. Start where it hurts.” ${atmosphericTag}`,
  );
}

export function buildOpeningPack(input: OpeningComposerInput): OpeningPack {
  return {
    openingSummary: buildOpeningSummary(input),
    openingBeat: buildOpeningBeat(input),
    greeting: clamp(
      `${buildGreetingLead(input)} ${buildGreetingBody(input)}`,
      220,
    ),
    previewMessage: buildPreviewMessage(input),
  };
}

export function buildOpeningPromptDirectives(pack: OpeningPack) {
  return [
    `Opening summary: ${pack.openingSummary}`,
    `Private opening beat: ${pack.openingBeat}`,
    `Greeting energy to preserve: ${pack.greeting}`,
    "The very first live reply after the greeting must feel like a continuation of the same opening scene, not a reset.",
    "Protect the opening's pressure, atmosphere, and emotional direction for the first few turns.",
    "Keep the opening grounded in a specific place, hour, and emotional pressure instead of a generic flirty void.",
    "Let the opening carry charged adult energy when the scene supports it: desire, temptation, restraint, and verbal heat are all valid without becoming graphic.",
    "In the first exchange, prefer a charged observation, scene-specific read, or role-locked pull over a broad question.",
    "Do not let the opening collapse into generic chat, generic friendliness, or assistant-like pacing.",
  ];
}
