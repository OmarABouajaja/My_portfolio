/**
 * URL safety utilities to prevent javascript:/data:/vbscript: injection
 * and tabnabbing on external links / window.open calls.
 */

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "http:", "mailto:", "tel:"]);
const ALLOWED_IMAGE_PROTOCOLS = new Set(["https:", "http:"]);

export function isSafeUrl(raw: string | null | undefined, allowRelative = true): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;

  if (allowRelative && (trimmed.startsWith("/") || trimmed.startsWith("#"))) {
    // Disallow protocol-relative URLs like //evil.com
    if (trimmed.startsWith("//")) return false;
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function isSafeImageUrl(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }

  try {
    const parsed = new URL(trimmed);
    return ALLOWED_IMAGE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function openSafeExternal(raw: string | null | undefined): boolean {
  if (!isSafeUrl(raw, true)) return false;
  window.open(raw!.trim(), "_blank", "noopener,noreferrer");
  return true;
}
