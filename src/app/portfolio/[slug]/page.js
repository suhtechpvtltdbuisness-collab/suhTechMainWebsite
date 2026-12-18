// src/app/portfolio/[slug]/page.js
import Link from 'next/link';
import { notFound } from 'next/navigation';
import NavBar from '../../components/NavBar';
import FooterSection from '../../components/FooterSection';
import Image from 'next/image';
import { getBySlug, getList, mapPortfolioDetail, seoMetadata } from '@/lib/suhApi';
import { isImported } from "@/lib/merge";
import { isRemoteImage } from '@/lib/image';

export const revalidate = 60;

/** A project saved in the admin wins over the built-in case study with the same slug. */
async function loadProject(slug) {
  const fromApi = await getBySlug('portfolio', slug);
  if (fromApi) return mapPortfolioDetail(fromApi);
  // Built-in pages stop being served once the admin has taken over this list.
  if (isImported(await getList("portfolio"), Object.keys(projectCatalog))) return null;
  return projectCatalog[slug] || null;
}

const projectCatalog = {
  // 🔵 ORGA
  'orga-employee-management': {
    title: 'ORGA – All-In-One Team, Task & Operations Management Platform',
    description:
      'ORGA Is A Unified Operations Platform Designed To Help Growing Teams Manage Their People, Projects, Finance, And Support Workflows From A Single System. The Product Brings Together HRMS, Project Management, Finance, And Support Modules To Eliminate Tool Fragmentation And Improve Operational Visibility.',

    heroImage: '/images/Orga.png',

    challenge: {
      title: 'Challenge',
      description:
        'Designing A System That Could Serve Multiple Roles—HR, Managers, Finance Teams, And Support Agents—Without Overwhelming Users.',
      points: [
        'Balancing Feature Depth With Usability Across Modules',
        'Maintaining Consistent UX Across Different Workflows',
        'Enabling Cross-Module Data Flow Without Complexity',
        'Designing For Both Small Teams And Scaling Organizations',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'We Designed A Modular Yet Unified Platform Focused On Clarity, Efficiency, And Scalability.',
      points: [
        'HRMS Module: Employee Management, Attendance, Leave, And Records',
        'Project Management Module: Task Tracking, Timelines, Ownership, And Progress Visibility',
        'Finance Module: Expense Tracking, Budgets, And Financial Overview',
        'Support Module: Centralized Ticket Management And Internal/External Support Workflows',
        'Unified Dashboard For Cross-Functional Insights',
        'Role-Based Access To Keep Workflows Relevant And Focused',
      ],
    },

    impact: [
      {
        value: '30%',
        description: 'Reduced Operational Complexity By Consolidating Tools',
      },
      {
        value: '20%',
        description: 'Improved Cross-Team Coordination And Transparency',
      },
      {
        value: '40%',
        description: 'Faster Decision-Making With Centralized Data',
      },
      { value: '40%', description: 'Scalable Foundation For Growing Teams' },
    ],

    primaryCta: 'View Live Demo',
    primaryLink: 'https://www.orga.cc/',
  },

  // 🟡 VIRAJ
  'viraj-jewellers-website': {
    title: 'Viraj Jewellers – Digital Trust & Gold Exchange Experience',
    description:
      'Viraj Jewellers Is An Established Jewelry Brand Offering Services Such As Gold Purity Testing, Cash For Gold, Cash For Silver, And Cash For Diamonds. The Brand Needed A Digital Presence That Could Instantly Build Trust, Clearly Explain Processes, And Guide Users Confidently Toward Inquiry Or Walk-In Actions.',

    heroImage: '/images/Viraj.png',

    challenge: {
      title: 'Challenge',
      description:
        'Translating An Offline Trust-Driven Business Into A Digital Experience Where Users Feel Equally Confident Without Face-To-Face Interaction.',
      points: [
        'Communicating Transparency In Valuation And Testing',
        'Reducing Fear And Hesitation During High-Value Transactions',
        'Structuring Complex Services In A Simple, Reassuring Flow',
        'Designing A Premium Yet Approachable Visual Identity',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'Customers Looking To Sell Or Exchange Gold Often Hesitate Due To Trust And Transparency Concerns In The Digital Space:',
      points: [
        'Uncertainty Around Fair Gold Valuation And Pricing Transparency',
        'Concerns About Fraud, Underpricing, And Legitimacy',
        'Confusing Or Unclear Cash-For-Gold Processes',
        'Websites That Fail To Reflect Credibility, Trust, Or Professionalism',
        'Outdated Digital Presence That Weakens Brand Trust',
        'Lack Of Seamless Inquiry, Appointment, Or Walk-In Guidance',
      ],
    },

    impact: [
      {
        value: '30%',
        description: 'Higher User Confidence In Cash-For-Gold Services',
      },
      {
        value: '20%',
        description: 'Improved Inquiry And Appointment Conversions',
      },
      {
        value: '40%',
        description: 'Stronger Brand Reception And Better Offline Credibility',
      },
    ],

    primaryCta: 'View Live Website',
    primaryLink: 'https://www.virajjeweller.com/',
  },

  // 🟣 BOTBRIDGE
  'botbridge-support-automation': {
    title: 'BOT-BRIDGE – Intelligent Support Automation Platform',
    description:
      'BOT-BRIDGE Is A Customer Support Automation Solution Designed To Help Businesses Manage High Volumes Of Customer Inquiries With Efficiency And Intelligence. The Platform Focuses On Combining Chatbots, Automation, And A Centralized Helpdesk To Improve Response Times, Reduce Manual Workload, And Enhance Overall Customer Experience.',

    heroImage: '/images/Botbridge.png',

    challenge: {
      title: 'Challenge',
      description:
        'Designing A System That Balances Automation And Human Support Without Making The Experience Feel Robotic Or Disconnected.',
      points: [
        'Identifying Which Queries Could Be Safely Automated',
        'Ensuring Smooth Handoff From Bot To Human Agents',
        'Creating A Centralized Workflow For Multi-Channel Support',
        'Providing Actionable Insights For Support Managers',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'We Designed An End-To-End Support Experience Focused On Speed, Efficiency, And Visibility.',
      points: [
        'AI-Powered Chatbot To Handle Repetitive And Common Queries',
        'Centralized Helpdesk To Manage Tickets From All Channels',
        'Automated Ticket Creation, Categorization, And Assignment',
        'Priority-Based Workflows To Reduce Response Time',
        'Agent Dashboard With Clear Ticket Status And Ownership',
        'Analytics And Reporting To Track Performance And Identify Bottlenecks',
      ],
    },

    impact: [
      {
        value: '30%',
        description: 'Reduced Response Time For Customer Queries',
      },
      {
        value: '20%',
        description: 'Lower Agent Workload By Automating Repetitive Tasks',
      },
      {
        value: '40%',
        description: 'Improved Customer Satisfaction Through Faster Resolution',
      },
      {
        value: '40%',
        description: 'Better Operational Visibility For Support Teams',
      },
    ],

    primaryCta: 'See It in Action',
    primaryLink: 'https://www.suhtech.shop/',
  },

  // 🟢 SKILLGURU
  'skillguru-lms-platform': {
    title: 'Skill Guru – Unified Learning & Institution Management Platform',
    description:
      'Skill Guru Is A Digital Platform Designed For Educational Institutions And Training Centers To Manage Learning Resources, Tools, And Workflows Within A Single Ecosystem. The Objective Was To Replace Fragmented Systems With A Centralized, Scalable, And Easy-To-Use Interface That Improved Operational Efficiency And Learning Experience.',

    heroImage: '/images/Skillguru.png',

    challenge: {
      title: 'Challenge',
      description:
        'Creating A Platform That Could Unify Learning, Administration, And Resource Management While Remaining Intuitive For Both Educators And Learners.',
      points: [
        'Consolidating Multiple Tools Into A Single Platform',
        'Designing Workflows Adaptable To Different Institution Sizes',
        'Simplifying Adoption For Non-Technical Users',
        'Maintaining Clarity While Handling High-Operational Operations',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'We Designed A Unified Digital Ecosystem Focused On Simplicity, Scalability, And Control.',
      points: [
        'Centralized Dashboard For All Institutional Activities',
        'Unified Access To Learning Materials, Tests, And Data',
        'Structured Workflows For Content, Users, And Operations',
        'Seamless Collaboration Between Instructors, Students, And Administrators',
        'Scalable Architecture To Support Future Growth',
      ],
    },

    impact: [
      {
        value: '30%',
        description:
          'Improved Operational Efficiency Through Centralized Workflows',
      },
      {
        value: '20%',
        description: 'Reduced Dependency On Legacy Disconnected Tools',
      },
      {
        value: '40%',
        description: 'Better Organization Of Learning Resources And Records',
      },
      {
        value: '40%',
        description: 'Enhanced Learning Experience For Students And Educators',
      },
    ],

    primaryCta: 'View Live Demo',
    primaryLink: 'https://skills-guru.vercel.app/',
  },

  // 🔴 DHANGANGA
  'dhanganga-naye-soch-naya-kadam': {
    title: 'DHANGANGA – Local Services Discovery Platform',
    description:
      'DHANGANGA Is A Digital Platform Aimed At Connecting Users With Trusted Local Service Professionals Such As Electricians, Plumbers, Carpenters, Cleaners, And Other Essential Workers. The Goal Was To Create A Single, Reliable Ecosystem That Benefits Both Customers Seeking Services And Professionals Looking For Consistent Work And Visibility.',

    heroImage: '/Dhanaganga.png',

    challenge: {
      title: 'Challenge',
      description:
        'Designing A Platform That Builds Trust On Both Sides—Customers And Service Providers—While Keeping The Experience Simple For Users With Varying Levels Of Digital Literacy.',
      points: [
        'Establishing Trust Without Overwhelming Users',
        'Simplifying Service Listings And Pricing',
        'Ensuring Accountability After Service Completion',
        'Creating An Onboarding Flow That Local Professionals Could Easily Adopt',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'We Designed And Delivered An End-To-End Service Discovery Experience Focused On Clarity, Trust, And Accessibility.',
      points: [
        'Centralized Marketplace To Discover Verified Local Service Providers',
        'Profile Verification System With Skill Details And Ratings',
        'Transparent Pricing Structure And Clear Service Descriptions',
        'Booking And Appointment Management Flow',
        'Review And Feedback System To Ensure Accountability',
        'Simple Onboarding For Professionals To Improve Digital Visibility',
      ],
    },

    impact: [
      { value: '20%', description: 'Increase In Service Discovery Efficiency' },
      { value: '20%', description: 'Improvement In User Trust And Engagement' },
    ],

    primaryCta: 'Coming Soon',
    primaryLink: 'https://www.nayesochnayakadam.com/',
  },
  // 🔵 BKBS TRUST
  'bkbs-trust': {
    title: 'BKBS TRUST – Serving Communities With Care',
    description:
      'BKBS Trust Is A Social Organization Focused On Supporting Communities Through Healthcare, Education, And Welfare Initiatives. It Helps People Access Health Cards, Financial Assistance, And Essential Services. The Platform Also Encourages Donations To Support Individuals And Families In Need. Its Goal Is To Create Positive Social Impact And Improve Community Well-Being.',

    heroImage: '/images/bkbs.png',
    heroBg: 'linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%)',

    challenge: {
      title: 'Challenge',
      description:
        'Designing A Platform That Clearly Communicates The Organization\'s Mission While Making It Easy For Users To Access Healthcare Services And Donation Options.',
      points: [
        'Presenting Healthcare Services And Trust Information In A Clear Structure',
        'Building Credibility And Trust For Donations And Social Initiatives',
        'Simplifying The Health Card Application Process For Users',
        'Ensuring Easy Navigation For Users With Different Levels Of Digital Literacy',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'The Company Addressed These Challenges By Designing A Clear And Accessible Platform That Highlights Services, Builds Trust, And Simplifies Key Actions For Users.',
      points: [
        'Creating A Structured Layout To Clearly Present Healthcare Services And Initiatives',
        'Highlighting Trust Elements Like Impact Statistics, Testimonials, And Certifications',
        'Simplifying The Health Card Application And Donation Process With Clear Steps',
        'Using Clean Navigation And Clear CTAs To Help Users Easily Find Important Information',
      ],
    },

    impact: [
      { value: '30%', description: 'Increase In Health Card Applications' },
      { value: '25%', description: 'Improvement In User Trust And Donations' },
      { value: '20%', description: 'Faster Access To Healthcare Information' },
      { value: '35%', description: 'Higher Engagement With Community Programs' },
    ],

    primaryCta: 'View Live Website',
    primaryLink: 'https://www.bkbsewatrust.com/',
  },

  // SHOPIFY
  'moonbasik-gifting-store': {
    title: 'MINECHERISH – Online Gifting Platform',
    description:
      'Minecherish is an online gifting brand that offers curated gift hampers, sweets, and customized gift boxes for special occasions. The platform focuses on creating meaningful gifting experiences with thoughtfully designed products for events like weddings, festivals, and celebrations. It combines premium packaging, quality products, and personalized options to help customers share memorable gifts with their loved ones.',

    heroImage: '/images/shopify.png',
    heroBg: '#FFE2D3',

    challenge: {
      title: 'Challenge',
      description:
        'Designing A Platform That Clearly Communicates Product Value While Keeping The Shopping Experience Simple And Engaging For Users.',
      points: [
        'Organizing Product Images, Descriptions, And Pricing In A Clear Hierarchy',
        'Designing A Layout That Highlights Gifting Details And Product Inclusions',
        'Maintaining A Premium And Emotional Look Aligned With The Brand',
        'Ensuring The Page Remains Clean And Easy To Navigate Without Clutter',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'The Company Addressed These Challenges By Creating A Structured And Visually Balanced Product That Clearly Presents Product Information And Encourages Purchase.',
      points: [
        'Using High-Quality Product Images To Showcase The Gift Hampers',
        'Maintaining A Premium And Warm Visual Style To Reflect The Gifting Brand Identity',
        'Organizing Product Details And Inclusions In Easy-To-Read Sections',
        'Adding Clear Add To Cart And Purchase Options To Simplify The Buying Process',
      ],
    },

    impact: [
      { value: '25%', description: 'Increase In Product Page Engagement' },
      { value: '30%', description: 'Faster Product Decision Making' },
      {
        value: '25%',
        description: 'Improvement In Overall Shopping Experience',
      },
    ],

    primaryCta: 'View Live Store',
    primaryLink: 'https://flamingo-9981.myshopify.com/',
  },

  // 🌿 HIMALAYAN E-COMMERCE
  'himalayan-ecommerce-platform': {
    title: 'Himalayan Products – Authentic E-Commerce Platform',
    description:
      'We developed a scalable e-commerce platform focused on delivering authentic Himalayan products to customers across India. The platform bridges the gap between local Himalayan producers and modern consumers by offering a seamless digital marketplace for natural, organic, and handcrafted goods. This project was built with the vision of promoting sustainable living while supporting local communities and preserving traditional practices.',

    heroImage: '/images/himalaya.png', // User will provide actual image later
    heroBg: '#F0FDF4',
    imageFit: 'cover',

    challenge: {
      title: 'Challenge',
      description:
        'Designing An E-Commerce Platform That Ensures Authenticity Of Products While Providing A Smooth And Trustworthy Shopping Experience For Users Across India.',
      points: [
        'Ensuring Authentic Sourcing And Quality Assurance Of Himalayan Products',
        'Building Trust And Transparency For Online Purchases',
        'Managing A Diverse Product Catalog With Easy Navigation',
        'Creating A Scalable Platform To Handle Growing Users And Orders',
        'Providing A Seamless User Experience Across Devices',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'The Company Developed A User-Centric And Scalable E-Commerce Platform That Focuses On Authenticity, Usability, And Performance.',
      points: [
        'Designing A Clean And Structured Product Catalog With Smart Categorization',
        'Showcasing Product Authenticity Through Detailed Descriptions And Source Information',
        'Implementing Secure And Smooth Checkout And Payment Systems',
        'Optimizing Performance For Fast Browsing And Mobile Responsiveness',
        'Creating An Intuitive Interface For Easy Navigation And Shopping',
      ],
    },

    impact: [
      { value: '35%', description: 'Increase In Online Sales Of Himalayan Products' },
      { value: '30%', description: 'Growth In Customer Engagement And Repeat Purchases' },
      { value: '25%', description: 'Improvement In User Trust Through Authentic Product Listings' },
      { value: '40%', description: 'Better Reach For Local Himalayan Producers' },
    ],
    primaryCta: 'View Live Website',
    primaryLink: 'https://ecommer-store-puce.vercel.app/',
  },

  // 💖 VELLORA
  'vellora-dating-app': {
    title: 'Vellora – Next-Gen Dating & Social Discovery Platform',
    description:
      'Vellora is a safety-first mobile dating and social discovery platform designed to help users forge authentic, meaningful connections with confidence. Built with mandatory selfie verification, encrypted real-time chat, smart distance and interest filters, and proactive safety controls, Vellora redefines online dating by eliminating fake profiles, catfishing, and unsolicited harassment.',

    heroImage: '/images/vellora.png',
    heroBg: 'linear-gradient(135deg, #fce7f3 0%, #ede9fe 100%)',
    imageFit: 'cover',

    challenge: {
      title: 'Challenge',
      description:
        'Building a modern dating experience that addresses deep-rooted user anxieties around safety, privacy, and identity fraud while keeping onboarding frictionless and social discovery delightful.',
      points: [
        'Preventing fake profiles, bots, and catfishing through robust identity verification',
        'Protecting user privacy, personal data, and location boundaries',
        'Delivering low-latency, real-time messaging with instant push notifications',
        'Designing an engaging, fluid UI optimized for discovery gestures and swipe interactions',
        'Creating discreet, one-tap safety mechanisms for reporting and blocking abusive behavior',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'SUH Tech engineered an end-to-end mobile and web dating platform prioritizing trust, security, and effortless user connection.',
      points: [
        'Mandatory Selfie & Photo Verification ensuring only genuine, authenticated members',
        'Smart Discovery Engine with fine-grained age, distance radius, and lifestyle preference filters',
        'Secure Real-Time Messaging with mutual-match gating, media sharing, and typing indicators',
        'Comprehensive Safety Suite featuring 1-tap reporting, discreet blocking, and account visibility controls',
        'Fluid, Responsive Cross-Platform Interface crafted for seamless navigation and smooth micro-animations',
        'High-Performance Cloud Architecture ensuring top-tier data encryption, sub-second latency, and 99.9% uptime',
      ],
    },

    impact: [
      { value: '99.8%', description: 'Profile Verification & Authenticity Rate' },
      { value: '40%', description: 'Increase in Meaningful Conversations & Matches' },
      { value: '50%', description: 'Reduction in Spam, Bots & Harassment Incidents' },
      { value: '35%', description: 'Growth in Daily Active User Engagement' },
    ],

    primaryCta: 'View Live Website',
    primaryLink: 'https://vellora.my/',
  },

  // 🚗 AUTOROMA
  'autoroma-car-perfume-store': {
    title: 'Autoroma – Luxury Car Perfume E-Commerce Store',
    description:
      'Autoroma Is A Premium Car Fragrance Brand Built Around The Idea Of "Drive Luxury, Breathe Elegance." We Designed And Developed An Immersive E-Commerce Website That Presents Its Perfume Collection With A Dark, Cinematic Look, Interactive 3D Product Visuals, And A Smooth Path From Discovery To Purchase.',

    heroImage: '/images/autoroma.png',
    heroBg: '#0A0A0A',
    imageFit: 'cover',

    challenge: {
      title: 'Challenge',
      description:
        'Fragrance Is Hard To Sell Online Because Customers Cannot Smell It. The Brand Needed A Digital Experience That Conveys Luxury, Emotion, And Trust Through Visuals Alone.',
      points: [
        'Communicating A Premium Brand Feel Without Physical Product Experience',
        'Showcasing Bottle Design, Labels, And Fragrance Notes Clearly',
        'Standing Out In A Crowded Car Accessories Market',
        'Keeping A Rich Visual Style Fast And Smooth On Mobile Devices',
        'Guiding Visitors From Browsing To Checkout With Minimal Friction',
      ],
    },

    solution: {
      title: 'Solution Provided By SUH Tech',
      description:
        'We Built An Elegant, Performance-Focused Storefront That Pairs A Luxury Visual Identity With A Simple And Reliable Shopping Flow.',
      points: [
        'Dark, Gold-Accented Design Language That Reflects Automotive Luxury',
        'Interactive 3D Product Hero To Showcase The Perfume Bottle From Every Angle',
        'Structured Collection Pages With Fragrance Notes And Product Details',
        'Brand Story Section Highlighting Craftsmanship And Quality',
        'Cart, User Account, And Secure Checkout For A Seamless Purchase Journey',
        'Fully Responsive Layout Optimized For Speed Across All Devices',
      ],
    },

    impact: [
      { value: '40%', description: 'Higher Visitor Engagement On Product Pages' },
      { value: '30%', description: 'Increase In Add-To-Cart Actions' },
      { value: '25%', description: 'Improvement In Perceived Brand Value' },
      { value: '35%', description: 'Faster Page Load On Mobile Devices' },
    ],

    primaryCta: 'View Live Website',
    primaryLink: 'https://www.autoroma.in/',
  },
};

async function PortfolioDetailPage({ params }) {
  const { slug } = await params;
  const data = await loadProject(slug);

  if (!data) notFound();

  return (
    <main className='min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 overflow-x-hidden'>
      <NavBar />

      {/* Hero Section */}
      <section className='relative pt-[196px] pb-16 px-[60px] overflow-hidden bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100'>
        {/* Background Glow - Top Right Corner */}
        <div className='absolute -top-24 -right-32 w-[500px] md:w-[700px] opacity-80 pointer-events-none z-0'>
          <Image
            src='/images/Ellipse 604_projectdetailsorga.svg'
            alt='bg-glow'
            width={750}
            height={750}
            className='w-full h-auto'
          />
        </div>

        <div className='max-w-[1320px] mx-auto relative z-10'>
          <div
            className='flex flex-col lg:flex-row gap-8 items-start'
            style={{ gap: '32px' }}
          >
            {/* Left Content — 664px wide, 450px tall, spaced vertically */}
            <div
              className='flex flex-col justify-between'
              style={{ width: '664px', maxWidth: '100%', minHeight: '450px' }}
            >
              <h1 className='text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight'>
                {data.title}
              </h1>

              {(data.client || data.category) && (
                <p className='text-sm uppercase tracking-[0.2em] text-purple-600 dark:text-purple-400 mt-4'>
                  {[data.client, data.category].filter(Boolean).join(' · ')}
                </p>
              )}

              <p className='text-base sm:text-lg text-gray-700 dark:text-gray-300 leading-relaxed mt-6 whitespace-pre-line'>
                {data.description}
              </p>

              {data.primaryCta && (
                <Link
                  href={data.primaryLink || '#'}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-block mt-6 px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all duration-300 self-start'
                >
                  {data.primaryCta}
                </Link>
              )}
            </div>

            {/* Right Image — 600×450 container with optional bg color */}
            {data.heroImage && (
              <div
                className='relative overflow-hidden flex-shrink-0 z-20'
                style={{
                  width: '600px',
                  maxWidth: '100%',
                  height: '450px',
                  borderRadius: '32px',
                  backgroundColor: data.heroBg || 'transparent',
                }}
              >
                <Image
                  src={data.heroImage}
                  alt={data.title}
                  fill
                  unoptimized={isRemoteImage(data.heroImage)}
                  className={data.imageFit === 'cover' ? 'object-cover' : 'object-contain'}
                  sizes='600px'
                  priority
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Section */}
      {/* Main Content Section */}
      <section className='relative py-20 px-4 sm:px-6 lg:px-12 overflow-hidden bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100'>
        {/* Background Glow */}
        <img
          src='/Ellipse 604.svg'
          alt='bg-glow'
          className='absolute -bottom-32 left-0 w-[600px] md:w-[800px] opacity-90 pointer-events-none z-0'
        />

        <div className='max-w-7xl mx-auto relative z-10'>
          {/* Timeline Wrapper */}
          <div className='relative pl-16'>
            <div className='absolute left-5 top-0 bottom-0 w-[4px] bg-gray-300 rounded-full'></div>

            {data.challenge && (<>
            {/* PURPLE SEGMENTS */}
            <div
              className='
    absolute left-5 h-24 w-[4px] bg-purple-600 rounded-full
    top-6
    max-md:top-6
  '
            ></div>

            {/* Line 2 */}
            <div
              className='
    absolute left-5 h-24 w-[4px] bg-purple-600 rounded-full
    top-[430px]
    max-md:top-[580px]
  '
            ></div>

            {/* Line 3 */}
            <div
              className='
    absolute left-5 h-24 w-[4px] bg-purple-600 rounded-full
    top-[830px]
    max-md:top-[1250px]
  '
            ></div>

            </>)}

            {/* -----CHALLENGE -------------*/}
            {data.challenge && (
            <div className='mb-28'>
              <h2 className='text-3xl font-bold text-gray-900 dark:text-white mb-3'>
                {data.challenge.title}
              </h2>

              <p className='text-gray-600 dark:text-gray-300 max-w-3xl mb-6'>
                {data.challenge.description}
              </p>

              <p className='font-semibold text-gray-900 dark:text-gray-100 mb-3'>
                Key Challenges Included:
              </p>

              <ul className='space-y-2 max-w-3xl'>
                {data.challenge.points.map((point, i) => (
                  <li
                    key={i}
                    className='flex gap-3 text-gray-600 dark:text-gray-300'
                  >
                    <span className='text-purple-600 mt-1'>•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            )}

            {/* ---------- TECHNOLOGIES + GALLERY (admin projects) ---------- */}
            {data.technologies?.length > 0 && (
              <div className='mb-20'>
                <h2 className='text-3xl font-bold text-gray-900 dark:text-white mb-6'>Technologies</h2>
                <div className='flex flex-wrap gap-3 max-w-3xl'>
                  {data.technologies.map((tech) => (
                    <span key={tech} className='px-4 py-2 rounded-full bg-purple-50 dark:bg-gray-900 border border-purple-100 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200'>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {data.gallery?.length > 0 && (
              <div className='mb-20'>
                <h2 className='text-3xl font-bold text-gray-900 dark:text-white mb-6'>Gallery</h2>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl'>
                  {data.gallery.map((src) => (
                    <div key={src} className='relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md'>
                      <Image src={src} alt={data.title} fill unoptimized={isRemoteImage(src)} className='object-cover' sizes='(max-width: 640px) 100vw, 50vw' />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* -------------------- SOLUTION ------------------ */}
            {data.solution && (
            <div className='mb-28'>
              <h2 className='text-3xl font-bold text-gray-900 dark:text-white mb-3'>
                {data.solution.title}
              </h2>

              <p className='text-gray-600 dark:text-gray-300 max-w-3xl mb-6'>
                {data.solution.description}
              </p>

              <ul className='space-y-2 max-w-3xl'>
                {data.solution.points.map((point, i) => (
                  <li
                    key={i}
                    className='flex gap-3 text-gray-600 dark:text-gray-300'
                  >
                    <span className='text-purple-600 mt-1'>•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            )}

            {/* ------------------- IMPACT ------------------ */}
            {data.impact?.length > 0 && (
            <div>
              <h2 className='text-3xl font-bold text-gray-900 dark:text-white mb-10'>
                Impact
              </h2>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl'>
                {data.impact.map((item, i) => (
                  <div
                    key={i}
                    className='bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-md border border-purple-100 dark:border-gray-700'
                  >
                    <div className='text-4xl font-bold text-gray-900 dark:text-white mb-2'>
                      {item.value}
                    </div>
                    <p className='text-sm text-gray-600 dark:text-gray-300 leading-relaxed'>
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            )}

            <div className='text-center pt-10'>
              <Link
                href='/portfolio'
                className='inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all duration-300'
              >
                <span>←</span>
                <span>Back to Portfolio</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
{
  /* <div className="text-center pt-10">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all duration-300"
        >
          <span>←</span>
          <span>Back to Portfolio</span>
        </Link>
      </div> */
}

export async function generateStaticParams() {
  const fromApi = (await getList('portfolio')).map((p) => p.slug).filter(Boolean);
  return [...new Set([...Object.keys(projectCatalog), ...fromApi])].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await loadProject(slug);

  if (!data) {
    return {
      title: 'Portfolio | SUH Tech Private Limited',
      description:
        'Web application development and DevOps project portfolio by SUH Tech Private Limited.',
      icons: { icon: '/icons/SUHTechLogo (1).svg' },
      alternates: {
        canonical: `https://www.suhtech.top/portfolio/${slug}`,
      },
    };
  }

  return seoMetadata(data.seo, {
    title: `${data.title} - Portfolio | SUH Tech Private Limited`,
    description: data.description,
    keywords: [
      data.title.toLowerCase(),
      'web app development',
      'devops project',
      'case study',
      'portfolio',
      'SUH Tech',
    ],
    openGraph: {
      title: `${data.title} - Portfolio | SUH Tech Private Limited`,
      description: data.description,
      url: `https://www.suhtech.top/portfolio/${slug}`,
    },
    alternates: {
      canonical: `https://www.suhtech.top/portfolio/${slug}`,
    },
    icons: { icon: '/icons/SUHTechLogo (1).svg' },
  });
}

export default PortfolioDetailPage;
