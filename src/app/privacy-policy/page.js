import FooterSection from "../components/FooterSection";
import NavBar from "../components/NavBar";
import { getSection } from "@/lib/sections";

export const revalidate = 60;

export default async function PrivacyPolicy() {
  const content = await getSection("privacy");
  return (
    <>
      <NavBar />

      <div className="w-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        {/* Header Section */}
        <div className="relative w-full min-h-[280px] sm:min-h-[350px] md:min-h-[490px] mt-22">
          {/* Background Image */}
          <img
            src="/Union.svg"
            alt="Header Background"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Overlay (optional but improves readability)
          <div className="absolute inset-0 bg-black/40"></div> */}

          {/* Header Text */}
          <div className="relative z-10 flex items-center h-full max-w-7xl mx-auto px-10 pt-35">
            <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-bold">
              {content.title}
            </h1>
          </div>
        </div>

        {/* Main Content */}
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 prose prose-sm dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: content.html }}
        />
      </div>

      <FooterSection />
    </>
  );
}