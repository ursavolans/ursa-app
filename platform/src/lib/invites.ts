// Friend access by invite link + email code (#526): pure validation and formatting helpers.

export const INVITE_DAYS = 14;
export const CODE_MINUTES = 15;
export const CODE_LENGTH = 6;
export const CODE_MAX_ATTEMPTS = 5;

export type UserRole = "owner" | "friend";
export type UserStatus = "active" | "revoked";
export type InviteStatus = "pending" | "accepted" | "revoked" | "expired";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Normalize an email address for storage and case-insensitive matching. */
export function normalizeEmail(raw: string | null | undefined): string {
  return String(raw ?? "")
    .trim()
    .toLowerCase();
}

/** Validate a normalized or raw email address. */
export function isValidEmail(raw: string | null | undefined): boolean {
  const email = normalizeEmail(raw);
  return email.length > 0 && email.length <= 254 && EMAIL_RE.test(email);
}

/** Strip spaces and dashes from a 6-digit verification code input. */
export function normalizeCode(raw: string | null | undefined): string {
  return String(raw ?? "")
    .replace(/[\s-]+/g, "")
    .trim();
}

/** Check whether a code consists of exactly 6 digits. */
export function isValidCode(raw: string | null | undefined): boolean {
  return /^\d{6}$/.test(normalizeCode(raw));
}

/** Clean an optional label for an invite or friend display name. */
export function normalizeFriendLabel(raw: string | null | undefined): string {
  return String(raw ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** Default display name from an email when the owner gave the invite no label. */
export function nameFromEmail(email: string): string {
  const local = normalizeEmail(email).split("@")[0] ?? "";
  const clean = local.replace(/[._+-]+/g, " ").trim();
  if (!clean) return "Friend";
  return clean.charAt(0).toUpperCase() + clean.slice(1, 60);
}

/** Determine the current lifecycle state of an invite record. */
export function inviteStatus(
  invite: {
    acceptedAt: Date | null;
    revokedAt: Date | null;
    expiresAt: Date | null;
  },
  now = new Date(),
): InviteStatus {
  if (invite.acceptedAt) return "accepted";
  if (invite.revokedAt) return "revoked";
  if (invite.expiresAt && invite.expiresAt.getTime() <= now.getTime()) return "expired";
  return "pending";
}

/** Build the public invite URL from origin and raw token. */
export function inviteUrl(origin: string, token: string): string {
  const base = origin.replace(/\/+$/, "");
  return `${base}/invite/${encodeURIComponent(token)}`;
}
