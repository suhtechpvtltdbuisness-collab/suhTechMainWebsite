/**
 * SUH Tech API client for the website (server-side only).
 *
 * Everything the admin panel saves lives in the SUH Tech API. The website reads
 * the public endpoints here and caches them for REVALIDATE seconds, so an admin
 * change shows on the site within about a minute.
 *
 * Every getter returns a safe empty value (null / []) when the API is down, so a
 * page never crashes: callers fall back to the content built into the site.
 */

export const SUH_API_URL = (
  process.env.SUH_API_URL ||
  process.env.NEXT_PUBLIC_SUH_API_URL ||
  "https://api.suhtech.top/api/v1"
).replace(/\/$/, "");

export const SUH_API_ORIGIN = new URL(SUH_API_URL).origin;

/** Seconds a cached API response is reused before it is fetched again. */
export const REVALIDATE = 60;

async function apiGet(path) {
  try {
    const res = await fetch(`${SUH_API_URL}${path}`, {
      next: { revalidate: REVALIDATE, tags: ["suh-api"] },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success === false ? null : json?.data ?? null;
  } catch {
    return null;
  }
}

function toList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.docs)) return data.docs;
  return [];
}

const bySortOrder = (a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999);

/** Active records of a public list endpoint, in the admin's sort order. */
export async function getList(resource, params = {}) {
  const qs = new URLSearchParams({ limit: "100", ...params }).toString();
  return toList(await apiGet(`/public/${resource}?${qs}`))
    .filter((item) => item && item.isActive !== false)
    .sort(bySortOrder);
}

/** One record by slug (blogs, services, portfolio, jobs, pages). */
export async function getBySlug(resource, slug) {
  const item = await apiGet(`/public/${resource}/${encodeURIComponent(slug)}`);
  return item && item.isActive !== false ? item : null;
}

export async function getSettings() {
  return (await apiGet("/public/settings")) || null;
}

/** Content saved in the admin's "Page content" editor (Pages API, `content` field). */
export async function getPageContent(slug) {
  const page = await getBySlug("pages", slug);
  return page?.content && typeof page.content === "object" ? page.content : null;
}

/**
 * Turns a stored image value into a loadable URL. The API returns
 * "http://localhost:5000/uploads/..." for uploads (its public URL setting is
 * wrong), so those are re-pointed at the API's real origin.
 */
export function assetUrl(value) {
  if (!value || typeof value !== "string") return "";
  const local = value.match(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/uploads\/.*)$/);
  if (local) return `${SUH_API_ORIGIN}${local[3]}`;
  if (value.startsWith("/uploads/")) return `${SUH_API_ORIGIN}${value}`;
  return value;
}

/** A non-empty string, or the fallback. */
export const pick = (value, fallback) =>
  typeof value === "string" ? (value.trim() ? value : fallback) : value ?? fallback;

/** A non-empty array, or the fallback. */
export const pickList = (value, fallback) => (Array.isArray(value) && value.length ? value : fallback);

export { mergeBySlug } from "./merge";

/* ---------- Mappers: API records -> the shapes the site's components use ---------- */

export const mapPortfolioCard = (p) => ({
  title: p.cardTitle || p.title,
  subtitle: p.subtitle || p.description || p.client || "",
  image: assetUrl(p.thumbnail || p.images?.[0]) || "/images/Rectangle_Web_Development.svg",
  slug: p.slug,
  year: [p.category, p.completedOn ? new Date(p.completedOn).getFullYear() : ""].filter(Boolean).join(" · "),
  fill: p.cardFill ?? true,
  fromApi: true,
});

const hasBlock = (b) => Boolean(b?.title || b?.description || b?.points?.length);

export const mapPortfolioDetail = (p) => ({
  title: p.title,
  description: p.description || "",
  heroImage: assetUrl(p.heroImage || p.thumbnail || p.images?.[0]),
  heroBg: p.heroBg,
  imageFit: p.imageFit || "cover",
  challenge: hasBlock(p.challenge) ? p.challenge : null,
  solution: hasBlock(p.solution) ? p.solution : null,
  client: p.client,
  category: p.category,
  technologies: p.technologies || [],
  gallery: (p.images || []).map(assetUrl).filter(Boolean),
  impact: (p.metrics || []).map((m) => ({ value: m.value, description: m.label })),
  primaryCta: p.primaryCta || (p.projectUrl ? "View Project" : null),
  primaryLink: p.projectUrl,
  seo: p.seo,
});

export const mapServiceCard = (s) => ({
  title: s.title,
  slug: s.slug,
  description: s.cardDescription || s.shortDescription || s.overview || "",
  summary: s.listSummary || s.shortDescription || s.overview || "",
  iconName: s.icon,
  fromApi: true,
});

export const mapServiceDetail = (s) => ({
  title: s.title,
  subtitle: s.shortDescription || "",
  overview: s.overview || "",
  image: assetUrl(s.image),
  outcomes: s.outcomes || [],
  technologies: s.technologies || [],
  process: (s.showProcess === false ? [] : s.process || []).map((p) => (p.description ? `${p.title}: ${p.description}` : p.title)),
  featureHeading: s.featureHeading || "What You Get",
  featureDescription: s.featureDescription || s.shortDescription || "",
  pricingHeading: s.pricingHeading || (s.pricing?.length || s.packages?.length ? `Pricing For ${s.title}` : ""),
  pricingDescription: s.pricingDescription || "",
  pricing: s.packages?.length
    ? s.packages.map((p) => ({ ...p, features: p.features || [] }))
    : (s.pricing || []).map((line) => ({ title: line, features: [] })),
  faqs: (s.faqs || []).map((f) => ({ q: f.question, a: f.answer })),
  seo: s.seo,
});

export const mapTestimonial = (t, i) => ({
  id: t.id || `api-${i}`,
  text: t.message,
  author: t.name,
  role: [t.designation, t.company].filter(Boolean).join(", "),
  rating: Number(t.rating) || 5,
  avatar: assetUrl(t.avatar),
});

export const mapFaq = (f) => ({ question: f.question, answer: f.answer });

function readTime(html) {
  const words = String(html || "").replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export const mapBlog = (b) => ({
  _id: b.id,
  title: b.title,
  slug: b.slug,
  excerpt: b.excerpt || "",
  content: b.content || "",
  category: b.category || "",
  tags: b.tags || [],
  author: b.author || "SUH Tech Team",
  imageUrl: assetUrl(b.coverImage),
  readTime: readTime(b.content),
  createdAt: b.publishedAt || b.createdAt,
  updatedAt: b.updatedAt,
  seo: b.seo,
});

export const mapJob = (j) => ({
  _id: j.id,
  title: j.title,
  slug: j.slug,
  type: j.type,
  location: j.location,
  department: j.department,
  experience: j.experience,
  salary: j.salary,
  description: j.description,
  applyEmail: j.applyEmail,
  deadline: j.deadline,
});

/** Metadata fields from an admin record's SEO block, if it has any. */
export function seoMetadata(seo, fallback = {}) {
  if (!seo) return fallback;
  return {
    ...fallback,
    ...(seo.metaTitle ? { title: seo.metaTitle } : {}),
    ...(seo.metaDescription ? { description: seo.metaDescription } : {}),
    ...(seo.keywords?.length ? { keywords: seo.keywords } : {}),
  };
}
