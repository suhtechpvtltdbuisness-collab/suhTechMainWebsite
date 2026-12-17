/**
 * Admin records first, then the site's built-in items whose slug isn't already
 * in the admin. An admin record with the same slug replaces the built-in one.
 * Safe to use in both server and client components.
 */
export function mergeBySlug(apiItems, builtIn, key = "slug") {
  const list = Array.isArray(apiItems) ? apiItems : [];
  const taken = new Set(list.map((i) => String(i[key] || "").toLowerCase()).filter(Boolean));
  return [...list, ...builtIn.filter((i) => !taken.has(String(i[key] || "").toLowerCase()))];
}
