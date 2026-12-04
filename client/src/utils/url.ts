export const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

/**
 * Ensures external URLs submitted in the admin panel (e.g. "github.com/user" or "@handle")
 * never resolve as relative paths like "http://localhost:5173/github.com/user".
 */
export function normalizeExternalUrl(
  raw?: string | null,
  platform?: "github" | "linkedin" | "telegram",
): string {
  const v = (raw ?? "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|mailto:)/i.test(v)) return v;
  if (v.startsWith("//")) return `https:${v}`;
  if (platform === "telegram" && v.startsWith("@")) {
    return `https://t.me/${v.slice(1)}`;
  }
  return `https://${v.replace(/^\/+/, "")}`;
}

/**
 * Resolves uploaded asset URLs (images, CVs) for both local (/images/..., /cv/...)
 * and external (Cloudinary https://...) storage, supporting optional VITE_API_URL.
 */
export function resolveAssetUrl(raw?: string | null): string {
  const v = (raw ?? "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|data:|blob:)/i.test(v)) return v;
  if (v.startsWith("//")) return `https:${v}`;
  if (v.startsWith("/")) return `${API_BASE}${v}`;
  if (/^(images|cv|uploads)\//i.test(v)) return `${API_BASE}/${v}`;
  return `https://${v}`;
}
