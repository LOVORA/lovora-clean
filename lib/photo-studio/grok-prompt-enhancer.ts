import {
  extractOpenRouterText,
  requestOpenRouterChat,
} from "@/lib/chat/openrouter";
import type { CharacterImagePromptInput } from "@/lib/image-generation/types";

type GrokPhotoPromptEnhancement = {
  outfit?: string;
  outfitIntent?: string;
  sceneNote?: string;
  visualConstitution?: string[];
  selectionContractSummary?: string[];
  imageMoodContractSummary?: string[];
};

type EnhancePhotoStudioPromptArgs = {
  input: CharacterImagePromptInput;
  apiKey?: string | null;
};

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function clamp(value: string, max: number) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 3).trimEnd()}...`;
}

function unique(values: Array<string | null | undefined>, limit: number) {
  const seen = new Set<string>();
  const output: string[] = [];

  for (const value of values) {
    const cleaned = clean(value);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    output.push(cleaned);
    if (output.length >= limit) break;
  }

  return output;
}

function extractJsonObject(text: string) {
  const trimmed = text.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    const candidate = fencedMatch[1].trim();
    if (candidate.startsWith("{") && candidate.endsWith("}")) return candidate;
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return null;
}

function sanitizeList(value: unknown, limit: number) {
  if (!Array.isArray(value)) return [];
  return unique(
    value.map((item) => (typeof item === "string" ? clamp(item, 180) : "")),
    limit,
  );
}

function parseEnhancement(text: string): GrokPhotoPromptEnhancement | null {
  const json = extractJsonObject(text);
  if (!json) return null;

  try {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    return {
      outfit: clamp(clean(parsed.outfit), 260),
      outfitIntent: clamp(clean(parsed.outfitIntent), 320),
      sceneNote: clamp(clean(parsed.sceneNote), 520),
      visualConstitution: sanitizeList(parsed.visualConstitution, 8),
      selectionContractSummary: sanitizeList(parsed.selectionContractSummary, 7),
      imageMoodContractSummary: sanitizeList(parsed.imageMoodContractSummary, 6),
    };
  } catch {
    return null;
  }
}

function mergeEnhancement(
  input: CharacterImagePromptInput,
  enhancement: GrokPhotoPromptEnhancement,
): CharacterImagePromptInput {
  return {
    ...input,
    outfit: enhancement.outfit || input.outfit,
    outfitIntent: enhancement.outfitIntent || input.outfitIntent,
    sceneNote: unique(
      [
        input.sceneNote,
        enhancement.sceneNote,
        "Grok enhancement: preserve the selected identity exactly while making wardrobe, pose, fabric, room texture, and camera variation visibly distinct.",
      ],
      5,
    ).join(" "),
    visualConstitution: unique(
      [
        ...(input.visualConstitution ?? []),
        ...(enhancement.visualConstitution ?? []),
      ],
      28,
    ),
    selectionContractSummary: unique(
      [
        ...(input.selectionContractSummary ?? []),
        ...(enhancement.selectionContractSummary ?? []),
      ],
      18,
    ),
    imageMoodContractSummary: unique(
      [
        ...(input.imageMoodContractSummary ?? []),
        ...(enhancement.imageMoodContractSummary ?? []),
      ],
      14,
    ),
  };
}

export async function enhancePhotoStudioPromptWithGrok(
  args: EnhancePhotoStudioPromptArgs,
): Promise<CharacterImagePromptInput> {
  const apiKey = args.apiKey?.trim();
  if (!apiKey) return args.input;

  const input = args.input;
  const prompt = [
    "Improve this image-generation prompt contract for a fictional adult Photo Studio image.",
    "Preserve all identity lock details exactly. Do not change age, face, body proportions, skin tone, hair, eyes, ethnicity/region, or character identity.",
    "Make the selected outfit, pose, and background visually more distinct and specific.",
    "Focus on wardrobe material, fabric behavior, fit, silhouette, accessories, color palette, pose geometry, room lighting, camera distance, and scene texture.",
    "Return strict JSON only with these keys:",
    `{"outfit":"...","outfitIntent":"...","sceneNote":"...","visualConstitution":["..."],"selectionContractSummary":["..."],"imageMoodContractSummary":["..."]}`,
    "",
    "Rules:",
    "- same fictional adult character",
    "- no celebrity, public figure, brand, copyrighted character, or protected style reference",
    "- no new nudity level; keep current content tier and exposure",
    "- improve specificity without weakening safety or identity lock",
    "- outfit must be concrete enough that two outfit presets produce visibly different images",
    "- pose must remain readable and not collapse into a close-up portrait",
    "- no markdown",
    "",
    `Character: ${clean(input.characterName)}`,
    clean(input.profession) ? `Profession: ${clean(input.profession)}` : "",
    clean(input.outfit) ? `Selected outfit: ${clean(input.outfit)}` : "",
    clean(input.outfitIntent) ? `Outfit intent: ${clean(input.outfitIntent)}` : "",
    clean(input.pose) ? `Pose contract: ${clean(input.pose)}` : "",
    clean(input.environment) ? `Environment: ${clean(input.environment)}` : "",
    clean(input.backgroundIntent) ? `Background intent: ${clean(input.backgroundIntent)}` : "",
    clean(input.camera) ? `Camera: ${clean(input.camera)}` : "",
    clean(input.lightingMood) ? `Lighting: ${clean(input.lightingMood)}` : "",
    clean(input.palette) ? `Palette: ${clean(input.palette)}` : "",
    clean(input.accessoryVibe) ? `Accessories: ${clean(input.accessoryVibe)}` : "",
    clean(input.makeupStyle) ? `Makeup: ${clean(input.makeupStyle)}` : "",
    clean(input.sceneNote) ? `Current scene note: ${clean(input.sceneNote)}` : "",
    input.selectionContractSummary?.length
      ? `Selection contract: ${input.selectionContractSummary.join(" | ")}`
      : "",
    input.imageMoodContractSummary?.length
      ? `Mood contract: ${input.imageMoodContractSummary.join(" | ")}`
      : "",
    input.visualIdentityLock?.length
      ? `Identity lock: ${input.visualIdentityLock.join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const result = await requestOpenRouterChat({
      apiKey,
      maxTokens: 700,
      temperature: 0.88,
      title: "Lovora Photo Studio Prompt Enhancement",
      messages: [
        {
          role: "system",
          content:
            "You are a prompt-contract enhancer for safe fictional adult character photography. Return only valid JSON and preserve identity/safety constraints.",
        },
        { role: "user", content: prompt },
      ],
    });

    const text = extractOpenRouterText(result.data);
    if (!text) return input;

    const enhancement = parseEnhancement(text);
    if (!enhancement) return input;

    return mergeEnhancement(input, enhancement);
  } catch {
    return input;
  }
}
