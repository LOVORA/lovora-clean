import { describe, expect, it } from "vitest";
import { ApiClientError, getFriendlyNetworkErrorMessage } from "@/lib/api-client";

describe("getFriendlyNetworkErrorMessage", () => {
  it("passes ApiClientError messages through", () => {
    expect(
      getFriendlyNetworkErrorMessage(new ApiClientError("Specific problem")),
    ).toBe("Specific problem");
  });

  it("maps fetch-like type errors to a user-friendly message", () => {
    expect(getFriendlyNetworkErrorMessage(new TypeError("fetch failed"))).toBe(
      "Network request failed. Please try again.",
    );
  });
});
