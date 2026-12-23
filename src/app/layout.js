import { ThemeProvider } from "@/components/theme-provider";
import Script from "next/script";
import MetaEvents from "@/components/MetaEvents";
import "./globals.css";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { getPageContent, getSettings } from "@/lib/suhApi";

export const metadata = {
  metadataBase: new URL('https://www.suhtech.top'),
  title: {
    default: "SUH Tech Private Limited | Web App Development & DevOps Services",
    template: "%s | SUH Tech Private Limited"
  },
  description:
    "SUH Tech Private Limited - India's leading website development company serving Mumbai, Bangalore, Delhi, Hyderabad, Chennai, Pune & all major cities. Expert web application development, DevOps solutions, cloud infrastructure, and digital transformation services. Trusted by 500+ businesses across India.",
  keywords: [
    "web app development",
    "web application development company",
    "devops services",
    "devops consulting",
    "CI/CD pipeline automation",
    "cloud infrastructure",
    "kubernetes deployment",
    "docker containerization",
    "aws devops",
    "azure devops",
    "react development",
    "next.js development",
    "node.js backend",
    "full stack development",
    "microservices architecture",
    "infrastructure as code",
    "terraform automation",
    "ansible automation",
    "jenkins CI/CD",
    "gitlab CI/CD",
    "github actions",
    "container orchestration",
    "cloud migration services",
    "it services company india",
    "software development company",
    "custom web application",
    "enterprise web solutions",
    "agile development",
    "scrum methodology",
    "api development",
    "restful api services",
    "graphql development",
    "database optimization",
    "performance optimization",
    "scalable web applications",
    // Location-based keywords - All Major Indian Cities
    // Delhi NCR
    "website development company in delhi",
    "web development company in noida",
    "web development services in gurgaon",
    "website design company delhi ncr",
    "best web development company in delhi",
    // Mumbai
    "website development company in mumbai",
    "web development services mumbai",
    "web design company in mumbai",
    "best website development company mumbai",
    "website development company in navi mumbai",
    // Bangalore
    "website development company in bangalore",
    "web development services bangalore",
    "web design company in bangalore",
    "best web development company bangalore",
    "website development company in bengaluru",
    // Hyderabad
    "website development company in hyderabad",
    "web development services hyderabad",
    "web design company in hyderabad",
    "best website development company hyderabad",
    // Chennai
    "website development company in chennai",
    "web development services chennai",
    "web design company in chennai",
    "best web development company chennai",
    // Pune
    "website development company in pune",
    "web development services pune",
    "web design company in pune",
    "best website development company pune",
    // Kolkata
    "website development company in kolkata",
    "web development services kolkata",
    "web design company in kolkata",
    "best web development company kolkata",
    // Ahmedabad
    "website development company in ahmedabad",
    "web development services ahmedabad",
    "web design company in ahmedabad",
    "best website development company ahmedabad",
    // Jaipur
    "website development company in jaipur",
    "web development services jaipur",
    "web design company in jaipur",
    // Chandigarh
    "website development company in chandigarh",
    "web development services chandigarh",
    "web design company in chandigarh",
    // Lucknow
    "website development company in lucknow",
    "web development services lucknow",
    // Kochi
    "website development company in kochi",
    "web development services kochi",
    "web design company in kerala",
    // Indore
    "website development company in indore",
    "web development services indore",
    // Bhopal
    "website development company in bhopal",
    "web development services bhopal",
    // Coimbatore
    "website development company in coimbatore",
    "web development services coimbatore",
    // Visakhapatnam
    "website development company in visakhapatnam",
    "web development services vizag",
    // Surat
    "website development company in surat",
    "web development services surat",
    // Nagpur
    "website development company in nagpur",
    "web development services nagpur",
    // Generic India keywords
    "website development company in india",
    "best web development company in india",
    "top website development companies india",
    "affordable web development services india",
    "custom website development india",
    "ecommerce website development india",
    "responsive web design company india",
    "professional website development services",
  ],
  authors: [{ name: "SUH Tech Private Limited" }],
  creator: "SUH Tech Private Limited",
  publisher: "SUH Tech Private Limited",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.suhtech.top",
    siteName: "SUH Tech Private Limited",
    title: "SUH Tech Private Limited | Web App Development & DevOps Experts",
    description:
      "Expert IT services provider specializing in web application development and DevOps solutions. Build scalable, high-performance web apps with modern cloud infrastructure and automated CI/CD pipelines.",
    images: [
      {
        url: "https://www.suhtech.top/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SUH Tech Private Limited - Web App Development & DevOps Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SUH Tech Private Limited | Web App Development & DevOps Services",
    description:
      "Leading IT service provider specializing in web application development and DevOps automation. Expert team delivering scalable solutions.",
    images: ["https://www.suhtech.top/og-image.jpg"],
    creator: "@suhtech",
  },
  alternates: {
    canonical: "https://www.suhtech.top",
  },
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
    yahoo: "your-yahoo-verification-code",
  },
  icons: {
    icon: "/icons/SUHTechLogo (1).svg",
    shortcut: "/icons/SUHTechLogo (1).svg",
    apple: "/icons/SUHTechLogo (1).svg",
  },
  category: "Technology",
};

export default async function RootLayout({ children }) {
  // Admin-managed site data for the NavBar and Footer (falls back to built-in content).
  const [settings, contact, navigation, sections] = await Promise.all([
    getSettings(),
    getPageContent("contact"),
    getPageContent("navigation"),
    getPageContent("sections"),
  ]);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "SUH Tech Private Limited",
    "url": "https://www.suhtech.top",
    "logo": "https://www.suhtech.top/icons/SUHTechLogo (1).svg",
    "description": "Leading IT service provider specializing in web application development and DevOps solutions",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Tower A, Global Technology Park, Marathahalli Outer Ring Road, Varthur Hobli",
      "addressLocality": "Bengaluru",
      "addressRegion": "Karnataka",
      "addressCountry": "IN"
    },
    "areaServed": [
      { "@type": "City", "name": "Delhi" },
      { "@type": "City", "name": "Noida" },
      { "@type": "City", "name": "Gurgaon" },
      { "@type": "City", "name": "Ghaziabad" },
      { "@type": "City", "name": "Mumbai" },
      { "@type": "City", "name": "Navi Mumbai" },
      { "@type": "City", "name": "Bangalore" },
      { "@type": "City", "name": "Bengaluru" },
      { "@type": "City", "name": "Hyderabad" },
      { "@type": "City", "name": "Chennai" },
      { "@type": "City", "name": "Pune" },
      { "@type": "City", "name": "Kolkata" },
      { "@type": "City", "name": "Ahmedabad" },
      { "@type": "City", "name": "Jaipur" },
      { "@type": "City", "name": "Chandigarh" },
      { "@type": "City", "name": "Lucknow" },
      { "@type": "City", "name": "Kochi" },
      { "@type": "City", "name": "Indore" },
      { "@type": "City", "name": "Bhopal" },
      { "@type": "City", "name": "Coimbatore" },
      { "@type": "City", "name": "Visakhapatnam" },
      { "@type": "City", "name": "Surat" },
      { "@type": "City", "name": "Nagpur" },
      { "@type": "Country", "name": "India" }
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-8178939033",
      "contactType": "Customer Service",
      "email": "reply@suhtech.in"
    },
    "sameAs": [
      "https://www.linkedin.com/company/suhtech",
      "https://twitter.com/suhtech",
      "https://www.facebook.com/suhtech"
    ],
    "areaServed": "Worldwide",
    "serviceType": [
      "Web Application Development",
      "DevOps Services",
      "Cloud Infrastructure",
      "CI/CD Automation",
      "Software Development"
    ]
  };

  const serviceStructuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "IT Services",
    "provider": {
      "@type": "Organization",
      "name": "SUH Tech Private Limited"
    },
    "areaServed": "Worldwide",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "IT Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Web Application Development"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "DevOps Services"
          }
        }
      ]
    }
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1645508677262774');
fbq('track', 'PageView');
`,
          }}
        />
        {/* End Meta Pixel Code */}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceStructuredData) }}
        />
      </head>
      <body className="antialiased">
        <Script
          id="contentsquare"
          strategy="afterInteractive"
          src="https://t.contentsquare.net/uxa/316925807530f.js"
        />

        <MetaEvents />

        <noscript>
          <img height="1" width="1" style={{ display: "none" }} alt=""
            src="https://www.facebook.com/tr?id=1645508677262774&ev=PageView&noscript=1" />
        </noscript>

        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteDataProvider value={{ settings, contact, navigation, sections }}>
            {children}
          </SiteDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
