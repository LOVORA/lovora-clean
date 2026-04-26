export type FeatureContext =
  | "chat"
  | "create"
  | "community"
  | "photo_studio"
  | "profile"
  | "policies"
  | "admin"
  | "general";

export function getFeatureContextFromPath(path?: string | null): FeatureContext {
  const value = (path ?? "").trim().toLowerCase();

  if (!value) return "general";
  if (value.startsWith("/chat")) return "chat";
  if (value.startsWith("/create-character")) return "create";
  if (value.startsWith("/community") || value.startsWith("/characters/public")) {
    return "community";
  }
  if (value.startsWith("/photo-studio")) return "photo_studio";
  if (value.startsWith("/my-profile")) return "profile";
  if (value.startsWith("/policies")) return "policies";
  if (value.startsWith("/admin")) return "admin";
  return "general";
}
