import defaults from "../content/sections.json";

/**
 * A section's built-in content with the admin's saved values over it. Empty
 * strings and empty lists keep the built-in value.
 */
export function mergeSection(name, saved) {
  const base = defaults[name];
  const out = { ...base };
  for (const [key, value] of Object.entries(saved?.[name] || {})) {
    if (value === "" || value === null || (Array.isArray(value) && !value.length)) continue;
    out[key] = value;
  }
  return out;
}
