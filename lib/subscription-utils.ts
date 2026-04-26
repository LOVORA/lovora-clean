import { createHash, randomBytes } from "crypto";

const CODE_PREFIX = "LVR";
const CODE_SEGMENT_LENGTH = 4;
const CODE_SEGMENT_COUNT = 3;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeSubscriptionCode(value: string) {
  return value.trim().replace(/\s+/g, "").toUpperCase();
}

export function hashSubscriptionCode(value: string) {
  const normalized = normalizeSubscriptionCode(value);
  return createHash("sha256").update(normalized).digest("hex");
}

function randomSegment() {
  const bytes = randomBytes(CODE_SEGMENT_LENGTH);
  let segment = "";
  for (let i = 0; i < CODE_SEGMENT_LENGTH; i += 1) {
    segment += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return segment;
}

export function generateSubscriptionCode() {
  const segments = Array.from({ length: CODE_SEGMENT_COUNT }, randomSegment);
  return [CODE_PREFIX, ...segments].join("-");
}

export function addDaysUtc(date: Date, days: number) {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}
