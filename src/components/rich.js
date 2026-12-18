/** Renders **bold** markers typed in the admin as <strong>. */
export function rich(text, className) {
  return String(text || "")
    .split("**")
    .map((part, i) => (i % 2 ? <strong key={i} className={className}>{part}</strong> : part));
}
