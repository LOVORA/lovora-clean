export const CREATE_CHARACTER_TOKEN_COST = 10;
export const CREATE_PREVIEW_REROLL_TOKEN_COST = 3;
export const IMAGE_STUDIO_GENERATE_TOKEN_COST = 5;
export const IMAGE_STUDIO_REROLL_TOKEN_COST = 1;

export type TokenChargeReason =
  | "character_create"
  | "character_preview_reroll"
  | "studio_generate"
  | "photo_reroll"
  | "monthly_reset"
  | "admin_adjustment";

export type ImageTokenChargeType =
  | "character_preview_reroll"
  | "studio_generate"
  | "photo_reroll";

export function getImageTokenCost(tokenChargeType: ImageTokenChargeType) {
  switch (tokenChargeType) {
    case "character_preview_reroll":
      return CREATE_PREVIEW_REROLL_TOKEN_COST;
    case "studio_generate":
      return IMAGE_STUDIO_GENERATE_TOKEN_COST;
    case "photo_reroll":
      return IMAGE_STUDIO_REROLL_TOKEN_COST;
  }
}

export function hasEnoughTokens(balance: number, cost: number) {
  return Number.isFinite(balance) && balance >= cost;
}

export function getTokenReasonLabel(reason: string) {
  switch (reason) {
    case "character_create":
      return "Character creation";
    case "character_preview_reroll":
      return "Preview refresh";
    case "studio_generate":
      return "Studio generation";
    case "photo_reroll":
      return "Image reroll";
    case "monthly_reset":
      return "Monthly allowance";
    case "admin_adjustment":
      return "Admin adjustment";
    default:
      return reason.replace(/_/g, " ");
  }
}
