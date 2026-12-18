import dynamic from "next/dynamic";
import Link from "next/link";
import Ecosystem from "./components/Ecosystem";
import FooterSection from "./components/FooterSection";
import HeroSection from "./components/HeroSection";
import NavBar from "./components/NavBar";
import StatsSection from "./components/StatsSection";
import WhyChooseUsSection from "./components/WhyChooseUs";
import { pageMetadata } from "@/lib/seo";
import {
  assetUrl,
  getList,
  getPageContent,
  mapFaq,
  mapServiceCard,
  mapTestimonial,
} from "@/lib/suhApi";
import CitiesSection from "./components/CitiesSection";
import { getSection } from "@/lib/sections";

// Admin changes show on the home page within a minute.
export const revalidate = 60;


const baseMetadata = {
  title: "Web App Development & DevOps Services | SUH Tech Private Limited",
  description:
    "India's #1 Website Development Company serving Mumbai, Bangalore, Delhi, Hyderabad, Chennai, Pune & 20+ cities. Expert web application development, DevOps automation, cloud infrastructure, and digital transformation. 500+ successful projects. Get free consultation today!",
  keywords: [
    // Location-based keywords - All Major Indian Cities
    "website development company in mumbai",
    "website development company in bangalore",
    "website development company in delhi",
    "website development company in hyderabad",
    "website development company in chennai",
    "website development company in pune",
    "website development company in kolkata",
    "website development company in ahmedabad",
    "website development company in jaipur",
    "website development company in chandigarh",
    "website development company in lucknow",
    "website development company in kochi",
    "website development company in indore",
    "website development company in bhopal",
    "website development company in coimbatore",
    "website development company in visakhapatnam",
    "website development company in surat",
    "website development company in nagpur",
    "web development services mumbai",
    "web development services bangalore",
    "web development services delhi",
    "web development services hyderabad",
    "web development services chennai",
    "web development services pune",
    "best web development company in india",
    "top website development companies india",
    "affordable web development services india",
    "custom website development india",
    "ecommerce website development india",
    "responsive web design company india",
    "professional website development services",
    "web app development company",
    "devops services provider",
    "web application development",
    "devops consulting services",
    "CI/CD automation",
    "cloud infrastructure services",
    "kubernetes experts",
    "docker containerization",
    "aws devops services",
    "react development company",
    "next.js development",
    "node.js backend services",
    "full stack development",
    "microservices architecture",
    "infrastructure automation",
    "terraform services",
    "jenkins CI/CD setup",
    "gitlab CI/CD implementation",
    "container orchestration",
    "cloud migration experts",
  ],
  openGraph: {
    title: "Web App Development & DevOps Services | SUH Tech Private Limited",
    description:
      "Expert IT services provider specializing in web application development and DevOps solutions. Build scalable, high-performance web apps with modern cloud infrastructure.",
    url: "https://www.suhtech.top",
    siteName: "SUH Tech Private Limited",
    images: [
      {
        url: "https://www.suhtech.top/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SUH Tech - Web App Development & DevOps Services",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Web App Development & DevOps Services | SUH Tech",
    description:
      "Expert IT services provider specializing in web application development and DevOps automation.",
    images: ["https://www.suhtech.top/og-image.jpg"],
  },
  alternates: {
    canonical: "https://www.suhtech.top",
  },
  icons: {
    icon: "/icons/SUHTechLogo (1).svg",
  },
};

// Dynamically import non-critical components
const VideoSection = dynamic(() => import("./components/VedioSection"), {
  loading: () => <div className="h-64 animate-pulse bg-gray-100 dark:bg-gray-800" />,
});
const AboutUsSection = dynamic(() => import("./components/AboutUs"));
const ServicesSection = dynamic(() => import("./components/ServicesSection"));
const TechStackSection = dynamic(() => import("./components/TechStackSection"));
const PortfolioSection = dynamic(() => import("./components/PortfolioSection"));
const ProcessSection = dynamic(() => import("./components/ProcessSection"));
const PricingSection = dynamic(() => import("./components/PricingSection"));
const IndustriesSection = dynamic(() => import("./components/IndustriesSection"));
const TestimonialsPage = dynamic(() => import("./components/Testimonial"));
const BlogResourcesSection = dynamic(() => import("./components/BlogResourcesSection"));
const CareersSection = dynamic(() => import("./components/CareersSection"));
const NewsletterSection = dynamic(() => import("../app/components/NewsLetters"));
const ContactFormSection = dynamic(() => import("./components/ContactForm"));
const FAQSection = dynamic(() => import("./components/Faq"));
const ProjectModal = dynamic(() => import("./components/ProjectModal"));



const Project = dynamic(() => import("./components/Project"));

/** Page content → SEO → Home (admin) overrides the built-in title/description. */
export async function generateMetadata() {
  return pageMetadata("home", baseMetadata);
}

/** Hero: an active "home" Hero Banner wins, then Page content → Home → Hero. */
function buildHero(banner, cms) {
  if (banner) {
    return {
      hero: {
        badge: banner.badge,
        headline: banner.title,
        subheadline: banner.subtitle,
        primaryCta: banner.primaryCta?.label,
        primaryHref: banner.primaryCta?.url,
        secondaryCta: banner.secondaryCta?.label,
        secondaryHref: banner.secondaryCta?.url,
        image: assetUrl(banner.image),
      },
      stats: banner.stats?.length ? banner.stats : cms?.heroStats,
    };
  }
  return { hero: cms?.hero ? { ...cms.hero, image: assetUrl(cms.hero.image) } : {}, stats: cms?.heroStats };
}

/** Featured project: a portfolio project marked Featured wins, then Page content → Home. */
function buildFeatured(project, cms) {
  if (project) {
    return {
      ...(cms?.eyebrow ? { eyebrow: cms.eyebrow } : {}),
      title: project.title,
      description: project.description,
      href: `/portfolio/${project.slug}`,
      image: assetUrl(project.thumbnail || project.images?.[0]),
      metrics: project.metrics,
    };
  }
  return cms ? { ...cms, image: assetUrl(cms.image) } : {};
}

export default async function Home() {
  const [content, heroes, services, portfolio, testimonials, faqs] = await Promise.all([
    getPageContent("home"),
    getList("heroes"),
    getList("services"),
    getList("portfolio"),
    getList("testimonials"),
    getList("faqs"),
  ]);
  const [cta, cities] = await Promise.all([getSection("portfolioCta"), getSection("cities")]);
  const banner = heroes.find((h) => !h.placement || h.placement === "home");
  const { hero, stats } = buildHero(banner, content);
  const featured = buildFeatured(portfolio.find((p) => p.isFeatured), content?.featured);

  return (
    <main className="bg-white dark:bg-black selection:bg-purple-500/30">
      <ProjectModal />
      <NavBar />

      {/* Hero & Stats */}
      <div className="pt-20">
        <HeroSection hero={hero} />
        <StatsSection items={stats} />
      </div>

      {/* Main Content with Consistent Spacing */}
      <div className="space-y-12 md:space-y-16 lg:space-y-20 px-4 md:px-6 lg:px-8 pb-8 md:pb-12">
        <AboutUsSection about={content?.about} stats={content?.aboutStats} />

        <ServicesSection items={services.map(mapServiceCard)} section={content?.servicesSection} />

        <Project featured={featured} />

        <Ecosystem content={content?.tech} />

        {/* Portfolio CTA */}
        <section className="relative py-12 md:py-16 lg:py-20 overflow-hidden rounded-3xl bg-gray-900 text-white">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-blue-900/50" />
          <div className="container mx-auto text-center px-6 md:px-8 lg:px-12 relative z-10">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6">
              {cta.heading}
            </h2>
            <p className="text-base md:text-lg text-gray-300 mb-8 md:mb-10 max-w-2xl mx-auto leading-relaxed">
              {cta.text}
            </p>
            <Link
              href={cta.buttonHref}
              className="inline-flex items-center px-6 md:px-8 py-3 md:py-4 rounded-full bg-white text-gray-900 font-bold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 cursor-pointer"
            >
              {cta.buttonLabel}
            </Link>
          </div>
        </section>

        <ProcessSection content={content?.process} />

        <PricingSection content={content?.pricing} />

        <IndustriesSection />

        <TestimonialsPage items={testimonials.map(mapTestimonial)} />

        <WhyChooseUsSection />

        <CitiesSection content={cities} />

        <section id="contact">
          <ContactFormSection />
        </section>

        <FAQSection items={faqs.map(mapFaq)} />
      </div>

      {/* Footer moved outside main content container */}
      <FooterSection />
    </main>
  );
}
