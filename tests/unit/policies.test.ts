import { describe, expect, it } from "vitest";
import { getPolicyBySlug, POLICY_DEFINITIONS } from "@/lib/policies";

describe("policy definitions", () => {
  it("keeps the launch policy set available", () => {
    expect(POLICY_DEFINITIONS).toHaveLength(8);
  });

  it("resolves a policy by slug", () => {
    const policy = getPolicyBySlug("adults-only-18-plus");

    expect(policy?.title).toBe("Adults Only / 18+ Only");
    expect(policy?.content.length).toBeGreaterThanOrEqual(4);
  });

  it("returns null for unknown slugs", () => {
    expect(getPolicyBySlug("missing-policy")).toBeNull();
  });
});
