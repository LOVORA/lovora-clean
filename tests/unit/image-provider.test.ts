import { afterEach, describe, expect, it, vi } from "vitest";
import { requestImageGeneration } from "@/lib/image-provider";

const safety = {
  isAdultOnly: true,
  subjectDeclared18Plus: true,
  consentConfirmed: true,
  depictsRealPerson: false,
  depictsPublicFigure: false,
  depictsFranchiseCharacter: false,
  depictsProtectedStyleRequest: false,
  lookalikeRiskFlag: false,
  namedCharacterReferenceFlag: false,
  nonConsensualFlag: false,
  underageRiskFlag: false,
  illegalContentFlag: false,
};

const promptInput = {
  characterName: "Test",
  studioMode: "normal" as const,
};

describe("requestImageGeneration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("passes persistPreviewSelection through to the route body", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          ok: true,
          imageUrl: "https://example.com/image.png",
          savedImageId: "img_123",
        }),
    } as Response);

    await requestImageGeneration({
      provider: "runware",
      kind: "gallery",
      characterId: "char_123",
      userId: "user_123",
      promptInput,
      safety,
      previewImageUrl: "https://example.com/preview.png",
      persistPreviewSelection: true,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] ?? [];
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(body.persistPreviewSelection).toBe(true);
    expect(body.previewImageUrl).toBe("https://example.com/preview.png");
  });

  it("does not set persistPreviewSelection for preview-only generation", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          ok: true,
          imageUrl: "https://example.com/image.png",
          previewMode: true,
        }),
    } as Response);

    await requestImageGeneration({
      provider: "runware",
      kind: "gallery",
      characterId: "char_123",
      userId: "user_123",
      promptInput,
      safety,
      previewOnly: true,
    });

    const [, init] = fetchMock.mock.calls[0] ?? [];
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(body.previewOnly).toBe(true);
    expect(body.persistPreviewSelection).toBeUndefined();
  });
});
