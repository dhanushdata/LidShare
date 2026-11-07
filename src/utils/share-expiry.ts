import { SHARE_LIFETIME_MS } from "@/utils/content-constants";

export type ShareExpiryStatus = "active" | "expired" | "invalid";

export type ShareExpiry = {
  status: ShareExpiryStatus;
  expiresAt: string | null;
  remainingMilliseconds: number | null;
};

export function calculateShareExpiry(
  createdAt: string,
  now: number = Date.now(),
): ShareExpiry {
  const createdTimestamp = Date.parse(createdAt);
  if (!Number.isFinite(createdTimestamp) || !Number.isFinite(now)) {
    return {
      status: "invalid",
      expiresAt: null,
      remainingMilliseconds: null,
    };
  }

  const expiresTimestamp = createdTimestamp + SHARE_LIFETIME_MS;
  const remainingMilliseconds = expiresTimestamp - now;

  return {
    status: remainingMilliseconds <= 0 ? "expired" : "active",
    expiresAt: new Date(expiresTimestamp).toISOString(),
    remainingMilliseconds: Math.max(0, remainingMilliseconds),
  };
}
