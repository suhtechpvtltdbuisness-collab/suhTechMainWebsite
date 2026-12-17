import NavBar from "../components/NavBar";
import FooterSection from "../components/FooterSection";
import BlogResourcesSection from "../components/BlogResourcesSection";
import { getList, mapBlog } from "@/lib/suhApi";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

const baseMetadata = {
  title: "Insights & Resources - Web Development & DevOps Blog | SUH Tech",
  description:
    "Technical articles, case studies, and industry insights from SUH Tech's engineering team. Learn about modern web application development, DevOps best practices, CI/CD automation, cloud infrastructure, and software engineering.",
  keywords: [
    "web development blog",
    "devops articles",
    "CI/CD best practices",
    "cloud architecture insights",
    "software engineering resources",
    "web app development guides",
    "devops tutorials",
  ],
  openGraph: {
    title: "Insights & Resources | SUH Tech Private Limited",
    description: "Technical articles and insights on web development and DevOps from our expert team.",
    url: "https://www.suhtech.top/insights",
  },
  alternates: {
    canonical: "https://www.suhtech.top/insights",
  },
  icons: {
    icon: "/icons/SUHTechLogo (1).svg",
  },
};

/** Page content → SEO → Insights (admin) overrides the built-in metadata. */
export async function generateMetadata() {
  return pageMetadata("insights", baseMetadata);
}

export default async function InsightsPage() {
  const blogs = (await getList("blogs")).map(mapBlog);
  return (
    <main className="min-h-screen bg-background text-foreground">
      <NavBar />
      <div className="mt-16 md:mt-20 lg:mt-24">
        <BlogResourcesSection items={blogs} showEmpty />
      </div>
      <FooterSection />
    </main>
  );
}
