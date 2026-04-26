import { describe, expect, it } from "vitest";
import {
  pickBestCharacterImageAsset,
  resolveCharacterImageMap,
} from "@/lib/character-image-assets";

describe("character image assets", () => {
  it("prefers primary avatar rows", () => {
    const best = pickBestCharacterImageAsset([
      {
        character_id: "one",
        public_url: "https://example.com/gallery.jpg",
        image_type: "gallery",
        is_primary: false,
        created_at: "2026-01-01T00:00:00.000Z",
      },
      {
        character_id: "one",
        public_url: "https://example.com/avatar.jpg",
        image_type: "avatar",
        is_primary: true,
        created_at: "2026-01-02T00:00:00.000Z",
      },
    ]);

    expect(best?.public_url).toBe("https://example.com/avatar.jpg");
  });

  it("uses fallbackByCharacterId when no image rows resolve", async () => {
    const result = await resolveCharacterImageMap({
      rows: [],
      fallbackByCharacterId: new Map([["one", "https://example.com/fallback.jpg"]]),
    });

    expect(result.get("one")).toBe("https://example.com/fallback.jpg");
  });
});
