import { assetUrl, getPageContent } from "./suhApi";

/**
 * Page metadata with the admin's SEO settings (Page content → SEO → <page>)
 * laid over the page's built-in metadata. Empty admin fields keep the built-in
 * value. `key` is one of: home, about, services, portfolio, insights, careers, contact.
 */
export async function pageMetadata(key, base) {
  const seo = (await getPageContent("seo"))?.[key];
  if (!seo) return base;

  const title = seo.title?.trim();
  const description = seo.description?.trim();
  const keywords = Array.isArray(seo.keywords) ? seo.keywords.filter(Boolean) : [];
  const image = assetUrl(seo.ogImage);

  return {
    ...base,
    // `absolute`: show the admin's title exactly, without the layout's title suffix.
    ...(title ? { title: { absolute: title } } : {}),
    ...(description ? { description } : {}),
    ...(keywords.length ? { keywords } : {}),
    openGraph: {
      ...(base.openGraph || {}),
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(image ? { images: [image] } : {}),
    },
  };
}
