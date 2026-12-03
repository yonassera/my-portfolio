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
