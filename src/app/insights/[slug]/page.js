import { notFound } from "next/navigation";
import FooterSection from "../../components/FooterSection";
import NavBar from "../../components/NavBar";
import AnimatedContent from './AnimatedContent';
import { getBySlug, getList, mapBlog } from "@/lib/suhApi";

export const revalidate = 60;

/** Blogs come from the admin panel (Website → Blogs) via the SUH Tech API. */
async function loadBlog(slug) {
  const blog = await getBySlug("blogs", slug);
  return blog ? mapBlog(blog) : null;
}

export async function generateStaticParams() {
  return (await getList("blogs")).filter((b) => b.slug).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await loadBlog(slug);

  if (!blog) {
    return {
      title: 'Insight Not Found | SUH Tech',
      description: 'The requested insight could not be found.',
    };
  }

  const title = blog.seo?.metaTitle || `${blog.title} | SUH Tech Insights`;
  const description = blog.seo?.metaDescription || blog.excerpt;
  return {
    title,
    description,
    ...(blog.seo?.keywords?.length ? { keywords: blog.seo.keywords } : {}),
    openGraph: {
      title: blog.title,
      description,
      images: [blog.imageUrl || '/images/og-default.png']
    }
  };
}

export default async function InsightDetailPage({ params }) {
  const { slug } = await params;
  const blog = await loadBlog(slug);

  if (!blog) notFound();

  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans">
      <NavBar />
      <AnimatedContent blog={blog} formattedDate={formattedDate} />
      <FooterSection />
    </main>
  );
}
