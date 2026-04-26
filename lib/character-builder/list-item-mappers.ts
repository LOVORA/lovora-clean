import {
  presentCharacterCard,
  type CharacterLike,
} from "@/lib/character-builder/presenters";
import {
  getLegacyCharacterState,
} from "@/lib/legacy-character-state";

export type BaseCharacterListItem = {
  id: string;
  slug: string;
  name: string;
  headline?: string | null;
  description?: string | null;
  tags?: string[] | null;
  payload?: unknown;
  primaryImageUrl?: string | null;
  imageStatus?: string | null;
  visibility?: string | null;
  updatedAt?: string | null;
  styleType?: string | null;
  exposeLegacyState?: boolean;
  ageLabel?: string | null;
  originLabel?: string | null;
  storySummary?: string | null;
  source?: "custom" | "community" | "professional";
  builtInCharacterSlug?: string | null;
  customCharacterId?: string | null;
  detailHrefOverride?: string | null;
  chatHref?: string | null;
  initialFavorited?: boolean;
  favoriteCount?: number;
  creatorName?: string | null;
  creatorHref?: string | null;
  likeCount?: number;
  chatCount?: number;
  popularityScore?: number;
  qualityScore?: number;
  isFeatured?: boolean;
  isFreeLocked?: boolean;
  collectionIds?: string[];
};

export type CharacterListCardView = {
  id: string;
  slug: string;
  name: string;
  updatedAt: string | null;
  ageLabel: string;
  originLabel: string;
  storySummary: string;
  imageUrl: string | null;
  source: "custom" | "community" | "professional";
  builtInCharacterSlug: string | null;
  customCharacterId: string | null;
  chatHref: string;
  detailHref: string;
  isLegacyAnime: boolean;
  deleteCharacterId: string;
  initialFavorited: boolean;
  favoriteCount: number;
  creatorName: string;
  creatorHref: string;
  likeCount: number;
  chatCount: number;
  popularityScore: number;
  qualityScore: number;
  isFeatured: boolean;
  isFreeLocked: boolean;
  collectionIds: string[];
  visibilityLabel: string;
};

function safeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function safeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function readPayloadIdentityField(payload: unknown, key: string): string {
  if (!payload || typeof payload !== "object") return "";
  const identity =
    "identity" in payload &&
    payload.identity &&
    typeof payload.identity === "object"
      ? (payload.identity as Record<string, unknown>)
      : null;

  const value = identity?.[key];
  return typeof value === "string" ? value.trim() : "";
}

export function mapCharacterListItemToCardView(
  item: BaseCharacterListItem,
): CharacterListCardView {
  const characterLike: CharacterLike = {
    id: item.id,
    slug: item.slug,
    name: item.name,
    headline: item.headline ?? "",
    description: item.description ?? "",
    tags: safeStringArray(item.tags ?? []),
    payload: item.payload,
  };

  const presented = presentCharacterCard(characterLike);
  const legacyState = getLegacyCharacterState({
    styleType: item.styleType,
    payload: item.payload,
  });

  const isLegacyAnime = item.exposeLegacyState ? legacyState.isLegacyAnime : false;
  const ageLabel = item.ageLabel ?? readPayloadIdentityField(item.payload, "age");
  const originLabel =
    item.originLabel ??
    (readPayloadIdentityField(item.payload, "region") ||
      readPayloadIdentityField(item.payload, "origin"));
  const storySummary =
    item.storySummary ??
    (presented.teaser ||
      safeString(item.description) ||
      safeString(item.headline));

  return {
    id: item.id,
    slug: item.slug,
    name: presented.title || item.name,
    updatedAt: item.updatedAt ?? null,
    ageLabel,
    originLabel,
    storySummary,
    imageUrl: item.primaryImageUrl ?? null,
    source: item.source ?? "custom",
    builtInCharacterSlug: item.builtInCharacterSlug ?? null,
    customCharacterId: item.customCharacterId ?? (item.source !== "professional" ? item.id : null),
    chatHref:
      item.chatHref ??
      ((item.source ?? "custom") === "professional"
        ? `/chat/${item.slug}`
        : `/chat/custom/${item.slug}`),
    detailHref:
      item.detailHrefOverride ??
      ((item.source ?? "custom") === "professional"
        ? `/characters/${item.slug}`
        : (item.source ?? "custom") === "community"
          ? `/community/${item.slug}`
          : `/my-characters/${item.slug}`),
    isLegacyAnime,
    deleteCharacterId: item.id,
    initialFavorited: item.initialFavorited === true,
    favoriteCount: typeof item.favoriteCount === "number" ? item.favoriteCount : 0,
    creatorName: safeString(item.creatorName),
    creatorHref: safeString(item.creatorHref),
    likeCount: typeof item.likeCount === "number" ? item.likeCount : 0,
    chatCount: typeof item.chatCount === "number" ? item.chatCount : 0,
    popularityScore: typeof item.popularityScore === "number" ? item.popularityScore : 0,
    qualityScore: typeof item.qualityScore === "number" ? item.qualityScore : 0,
    isFeatured: item.isFeatured === true,
    isFreeLocked: item.isFreeLocked === true,
    collectionIds: Array.isArray(item.collectionIds) ? item.collectionIds : [],
    visibilityLabel:
      (item.source ?? "custom") === "custom"
        ? item.visibility === "public"
          ? "Public"
          : "Private"
        : (item.source ?? "custom") === "community"
          ? "Community"
          : "Professional",
  };
}

export function mapCharacterListItemsToCardViews(
  items: BaseCharacterListItem[],
): CharacterListCardView[] {
  return items.map(mapCharacterListItemToCardView);
}
