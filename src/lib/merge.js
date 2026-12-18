/**
 * The list a page should show, given the admin's records and the site's built-in
 * items.
 *
 * Once the built-in content has been imported (the admin holds at least one
 * record with a built-in slug), the admin is the whole list, so hiding or
 * deleting an item there removes it from the site. Until then, admin records are
 * shown first and the built-in ones follow.
 * Safe to use in both server and client components.
 */
export function mergeBySlug(apiItems, builtIn, key = "slug") {
  const list = Array.isArray(apiItems) ? apiItems : [];
  const taken = new Set(list.map((i) => String(i[key] || "").toLowerCase()).filter(Boolean));
  const has = (i) => taken.has(String(i[key] || "").toLowerCase());
  if (builtIn.some(has)) return list;
  return [...list, ...builtIn];
}

/** True when the admin holds any of these slugs, i.e. the built-in pages are retired. */
export const isImported = (apiItems, slugs) => (apiItems || []).some((i) => slugs.includes(i.slug));
