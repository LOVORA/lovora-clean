export function sanitizeNextPath(raw?: string | null): string {
  if (!raw || typeof raw !== "string") {
    return "/my-characters";
  }

  if (!raw.startsWith("/")) {
    return "/my-characters";
  }

  if (raw.startsWith("//")) {
    return "/my-characters";
  }

  return raw;
}
