import { rich } from "@/components/rich";

const COLORS = ["text-purple-600 dark:text-purple-400", "text-blue-600 dark:text-blue-400", "text-cyan-600 dark:text-cyan-400", "text-indigo-600 dark:text-indigo-400", "text-pink-600 dark:text-pink-400"];
const lines = (text) => String(text || "").split("\n").filter(Boolean);

/** City coverage block on the home page (admin: Page content → Other sections → Cities). */
export default function CitiesSection({ content }) {
  return (
    <>
        {/* SEO Content Section - India Cities Coverage */}
        <section className="relative py-12 md:py-16 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-black border-y border-gray-200 dark:border-gray-800">
          <div className="container mx-auto px-6 md:px-8 lg:px-12">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {content.heading}
              </h2>

              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 text-center mb-12 text-lg leading-relaxed">
                  {rich(content.intro)}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                  {content.groups.map((group, i) => (
                    <div key={group.title} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow">
                      <h3 className={`text-xl font-bold mb-4 ${COLORS[i % COLORS.length]}`}>{group.title}</h3>
                      <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                        {lines(group.items).map((line) => {
                          const [name, ...rest] = line.split(" - ");
                          return (
                            <li key={line}>✓ <strong>{name}</strong>{rest.length ? ` - ${rest.join(" - ")}` : ""}</li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                  <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-6 rounded-2xl shadow-lg text-white hover:shadow-xl transition-shadow">
                    <h3 className="text-xl font-bold mb-4">{content.expertiseTitle}</h3>
                    <ul className="space-y-2">
                      {lines(content.expertise).map((line) => <li key={line}>✓ {line}</li>)}
                    </ul>
                  </div>
                </div>

                {/* Why Choose Us for Website Development */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 p-8 rounded-2xl border border-purple-200 dark:border-purple-800 mb-8">
                  <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{content.whyHeading}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {content.reasons.map((reason, i) => (
                    <div key={reason.title}>
                      <h4 className={`font-bold text-lg mb-2 ${COLORS[i % 4]}`}>{reason.title}</h4>
                      <p className="text-gray-700 dark:text-gray-300">{rich(reason.text)}</p>
                    </div>
                    ))}
                  </div>
                </div>

                {/* Call to Action */}
                <div className="text-center">
                  <p className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{rich(content.ctaTitle)}</p>
                  <p className="text-gray-700 dark:text-gray-300 mb-6">{rich(content.ctaText)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
