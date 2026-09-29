// Deterministic, locale/timezone-independent formatting so server-rendered
// and client-hydrated output always match exactly (no Intl APIs). Uses UTC
// getters (environment-independent) plus a fixed Asia/Almaty (+05:00, no DST)
// offset, since JS Date always normalizes any input offset to a true UTC instant.
const ALMATY_OFFSET_MS = 5 * 60 * 60_000;

function toAlmaty(iso: string): Date {
  return new Date(new Date(iso).getTime() + ALMATY_OFFSET_MS);
}

export function formatKzDate(iso: string): string {
  const date = toAlmaty(iso);
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getUTCFullYear()}`;
}

export function formatKzDateTime(iso: string): string {
  const date = toAlmaty(iso);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${formatKzDate(iso)}, ${hours}:${minutes}`;
}
