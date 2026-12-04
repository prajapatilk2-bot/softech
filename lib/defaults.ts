import type { Product, Service, SiteSettings } from "@/types/database";

/** Used only when Supabase isn't configured (local preview) or a read fails. Mirrors the SQL seed. */
export const DEFAULT_SETTINGS: SiteSettings = {
  id: "default",
  company_name: "TechCorp Solutions",
  tagline: "Building Tomorrow's Software Today",
  logo_url: null,
  favicon_url: null,
  hero_heading: "We Build Software That Scales",
  hero_subheading: "Custom web applications, mobile apps and SaaS products for ambitious businesses.",
  hero_cta_primary_text: "Get a Free Quote",
  hero_cta_primary_url: "#contact",
  hero_cta_secondary_text: "View Our Work",
  hero_cta_secondary_url: "#products",
  hero_image_url: null,
  about_heading: "About Us",
  about_description:
    "We are a passionate team of software engineers, designers, and strategists dedicated to building high-quality digital products.",
  phone: null,
  email: null,
  whatsapp: null,
  address: null,
  linkedin_url: null,
  twitter_url: null,
  github_url: null,
  instagram_url: null,
  seo_title: "TechCorp Solutions — Premium Software Development",
  seo_description: "We build custom web apps, mobile apps, and SaaS products for ambitious businesses.",
  canonical_url: null,
  og_image_url: null,
  ga4_id: null,
  gtm_id: null,
  meta_pixel_id: null,
  cookie_consent_enabled: true,
  stat_1_value: "10+",
  stat_1_label: "Years",
  stat_2_value: "50+",
  stat_2_label: "Projects",
  stat_3_value: "99%",
  stat_3_label: "Satisfaction",
  stat_4_value: "24/7",
  stat_4_label: "Support",
  header_height: "64",
  logo_height: "32",
  created_at: null,
  updated_at: null,
};

const t = null;
export const PREVIEW_SERVICES: Service[] = [
  ["Web Application Development", "Fast, secure and scalable web apps built with modern frameworks — from internal dashboards to customer-facing platforms.", "Monitor"],
  ["Mobile App Development", "Native-quality iOS and Android apps with a single codebase, polished UX and offline-first reliability.", "Smartphone"],
  ["SaaS Product Development", "End-to-end SaaS engineering: multi-tenancy, subscription billing, analytics and a roadmap built for growth.", "Cloud"],
  ["UI/UX Design", "Research-driven interface design and design systems that make complex products feel effortless.", "Palette"],
  ["API Development & Integration", "Clean, well-documented REST and GraphQL APIs, plus seamless integrations with the tools your business already uses.", "Code2"],
  ["Cloud & DevOps", "CI/CD pipelines, infrastructure as code and observability that keep your software fast, secure and always on.", "Server"],
].map(([title, description, icon], i) => ({
  id: `preview-s${i}`, title, description, icon, sort_order: i + 1, is_active: true, created_at: t,
}));

export const PREVIEW_PRODUCTS: Product[] = [
  { id: "preview-p1", name: "StreamlineHR", description: "All-in-one HR management: onboarding, leave tracking, payroll exports and performance reviews in a single, beautiful workspace.", image_url: null, badge: "Popular", price: "$49/mo", demo_url: "#", buy_url: "#contact", tech_stack: ["Next.js", "PostgreSQL", "Stripe"], sort_order: 1, is_active: true, created_at: t },
  { id: "preview-p2", name: "InvoiceFlow", description: "Create, send and track invoices in seconds. Recurring billing, multi-currency support and automatic payment reminders.", image_url: null, badge: "New", price: "$29/mo", demo_url: "#", buy_url: "#contact", tech_stack: ["React", "Node.js", "Supabase"], sort_order: 2, is_active: true, created_at: t },
  { id: "preview-p3", name: "AnalyticsIQ", description: "A business intelligence dashboard that turns raw data into clear, actionable insight with real-time charts and scheduled reports.", image_url: null, badge: "Beta", price: "Contact Us", demo_url: "#", buy_url: null, tech_stack: ["TypeScript", "ClickHouse", "Python"], sort_order: 3, is_active: true, created_at: t },
];
