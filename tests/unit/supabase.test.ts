import { describe, expect, it } from "vitest";
import { sanitizeNextPath } from "@/lib/navigation";

describe("sanitizeNextPath", () => {
  it("keeps a safe internal path", () => {
    expect(sanitizeNextPath("/my-characters")).toBe("/my-characters");
  });

  it("falls back for external-looking values", () => {
    expect(sanitizeNextPath("https://evil.test")).toBe("/my-characters");
    expect(sanitizeNextPath("//evil.test")).toBe("/my-characters");
  });

  it("falls back for empty values", () => {
    expect(sanitizeNextPath("")).toBe("/my-characters");
    expect(sanitizeNextPath(null)).toBe("/my-characters");
    expect(sanitizeNextPath(undefined)).toBe("/my-characters");
  });
});
