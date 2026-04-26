import { describe, expect, it } from "vitest";
import {
  CREATE_CHARACTER_TOKEN_COST,
  CREATE_PREVIEW_REROLL_TOKEN_COST,
  IMAGE_STUDIO_GENERATE_TOKEN_COST,
  IMAGE_STUDIO_REROLL_TOKEN_COST,
  getImageTokenCost,
  getTokenReasonLabel,
  hasEnoughTokens,
} from "@/lib/token-costs";

describe("token costs", () => {
  it("exports the product token costs", () => {
    expect(CREATE_CHARACTER_TOKEN_COST).toBe(10);
    expect(CREATE_PREVIEW_REROLL_TOKEN_COST).toBe(3);
    expect(IMAGE_STUDIO_GENERATE_TOKEN_COST).toBe(5);
    expect(IMAGE_STUDIO_REROLL_TOKEN_COST).toBe(1);
    expect(getImageTokenCost("studio_generate")).toBe(5);
  });

  it("checks whether the balance is enough for a token action", () => {
    expect(hasEnoughTokens(10, CREATE_CHARACTER_TOKEN_COST)).toBe(true);
    expect(hasEnoughTokens(2, CREATE_PREVIEW_REROLL_TOKEN_COST)).toBe(false);
  });

  it("maps ledger reasons to user-facing labels", () => {
    expect(getTokenReasonLabel("character_create")).toBe("Character creation");
    expect(getTokenReasonLabel("character_preview_reroll")).toBe("Preview refresh");
    expect(getTokenReasonLabel("studio_generate")).toBe("Studio generation");
    expect(getTokenReasonLabel("photo_reroll")).toBe("Image reroll");
    expect(getTokenReasonLabel("admin_adjustment")).toBe("Admin adjustment");
  });
});
