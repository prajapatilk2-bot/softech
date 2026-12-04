/**
 * Typed Supabase schema. Mirrors supabase/migrations/001_initial_schema.sql.
 * (Same shape as `supabase gen types typescript` output.)
 */
export type EnquiryStatus = "new" | "read" | "replied" | "archived";

export type SiteSettingsRow = {
  id: string;
  company_name: string | null;
  tagline: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  hero_heading: string | null;
  hero_subheading: string | null;
  hero_cta_primary_text: string | null;
  hero_cta_primary_url: string | null;
  hero_cta_secondary_text: string | null;
  hero_cta_secondary_url: string | null;
  hero_image_url: string | null;
  about_heading: string | null;
  about_description: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  address: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  github_url: string | null;
  instagram_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  canonical_url: string | null;
  og_image_url: string | null;
  ga4_id: string | null;
  gtm_id: string | null;
  meta_pixel_id: string | null;
  cookie_consent_enabled: boolean | null;
  stat_1_value: string | null;
  stat_1_label: string | null;
  stat_2_value: string | null;
  stat_2_label: string | null;
  stat_3_value: string | null;
  stat_3_label: string | null;
  stat_4_value: string | null;
  stat_4_label: string | null;
  header_height: string | null;
  logo_height: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type ServiceRow = {
  id: string;
  title: string;
  description: string;
  icon: string;
  sort_order: number | null;
  is_active: boolean | null;
  created_at: string | null;
};

export type ProductRow = {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  badge: string | null;
  price: string | null;
  demo_url: string | null;
  buy_url: string | null;
  tech_stack: string[] | null;
  sort_order: number | null;
  is_active: boolean | null;
  created_at: string | null;
};

export type EnquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: EnquiryStatus | null;
  created_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      site_settings: {
        Row: SiteSettingsRow;
        Insert: Partial<SiteSettingsRow>;
        Update: Partial<SiteSettingsRow>;
        Relationships: [];
      };
      services: {
        Row: ServiceRow;
        Insert: Omit<ServiceRow, "id" | "created_at"> & Partial<Pick<ServiceRow, "id" | "created_at">>;
        Update: Partial<ServiceRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Omit<ProductRow, "id" | "created_at"> & Partial<Pick<ProductRow, "id" | "created_at">>;
        Update: Partial<ProductRow>;
        Relationships: [];
      };
      enquiries: {
        Row: EnquiryRow;
        Insert: Pick<EnquiryRow, "name" | "email" | "message"> & Partial<EnquiryRow>;
        Update: Partial<EnquiryRow>;
        Relationships: [];
      };
      hero_slides: {
        Row: HeroSlideRow;
        Insert: Omit<HeroSlideRow, "id" | "created_at" | "updated_at"> & Partial<Pick<HeroSlideRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<HeroSlideRow>;
        Relationships: [];
      };
      social_links: {
        Row: SocialLinkRow;
        Insert: Omit<SocialLinkRow, "id" | "created_at"> & Partial<Pick<SocialLinkRow, "id" | "created_at">>;
        Update: Partial<SocialLinkRow>;
        Relationships: [];
      };
      pages: {
        Row: PageRow;
        Insert: Omit<PageRow, "id" | "created_at" | "updated_at"> & Partial<Pick<PageRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<PageRow>;
        Relationships: [];
      };
      blog_posts: {
        Row: BlogPostRow;
        Insert: Omit<BlogPostRow, "id" | "created_at" | "updated_at"> & Partial<Pick<BlogPostRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<BlogPostRow>;
        Relationships: [];
      };
      testimonials: {
        Row: TestimonialRow;
        Insert: Omit<TestimonialRow, "id" | "created_at"> & Partial<Pick<TestimonialRow, "id" | "created_at">>;
        Update: Partial<TestimonialRow>;
        Relationships: [];
      };
      team_members: {
        Row: TeamMemberRow;
        Insert: Omit<TeamMemberRow, "id" | "created_at"> & Partial<Pick<TeamMemberRow, "id" | "created_at">>;
        Update: Partial<TeamMemberRow>;
        Relationships: [];
      };
      faqs: {
        Row: FaqRow;
        Insert: Omit<FaqRow, "id" | "created_at"> & Partial<Pick<FaqRow, "id" | "created_at">>;
        Update: Partial<FaqRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type SiteSettings = SiteSettingsRow;
export type Service = ServiceRow;
export type Product = ProductRow;
export type Enquiry = EnquiryRow;

export type HeroSlideRow = {
  id: string;
  heading: string | null;
  subheading: string | null;
  image_url: string | null;
  cta_primary_text: string | null;
  cta_primary_url: string | null;
  cta_secondary_text: string | null;
  cta_secondary_url: string | null;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type SocialLinkRow = {
  id: string;
  label: string;
  url: string;
  sort_order: number;
  active: boolean;
  created_at: string;
};

export type HeroSlide = HeroSlideRow;
export type SocialLink = SocialLinkRow;

export type PageRow = {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  cover_image_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  show_in_header: boolean;
  show_in_footer: boolean;
  header_order: number;
  footer_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type BlogPostRow = {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  cover_image_url: string | null;
  author: string | null;
  tags: string[];
  meta_title: string | null;
  meta_description: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Page = PageRow;
export type BlogPost = BlogPostRow;

export type TestimonialRow = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  avatar_url: string | null;
  content: string;
  rating: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type TeamMemberRow = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  avatar_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type Testimonial = TestimonialRow;
export type TeamMember = TeamMemberRow;
export type Faq = FaqRow;
