-- ============================================================================
-- ABIRAM LABS — SUPABASE POSTGRESQL SCHEMA, RLS POLICIES & STORAGE BUCKETS
-- Founder: Abiram Sureshbabu | Ideas. Experiments. Products. Impact.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (Admin & Auth Role Verification)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uid text NOT NULL UNIQUE,
  email text NOT NULL UNIQUE,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  avatar_url text,
  designation text DEFAULT 'Founder & Developer — Abiram Labs',
  bio text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_description text NOT NULL,
  full_description text,
  category text NOT NULL,
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'Active Development',
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  display_order integer NOT NULL DEFAULT 0,
  needs_review boolean NOT NULL DEFAULT false,
  thumbnail_url text,
  cover_image text,
  live_demo_url text,
  github_url text,
  video_demo_url text,
  introduction text,
  problem_statement text,
  proposed_solution text,
  key_features jsonb NOT NULL DEFAULT '[]'::jsonb,
  architecture text,
  development_journey text,
  challenges text,
  future_roadmap text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_pub_status ON public.projects(publication_status);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON public.projects(display_order);

-- 3. PROJECT IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_images_project_id ON public.project_images(project_id);

-- 4. LAB DIVISIONS TABLE
CREATE TABLE IF NOT EXISTS public.lab_divisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  code text NOT NULL,
  name text NOT NULL,
  tagline text NOT NULL,
  description text NOT NULL,
  accent_color text NOT NULL DEFAULT '#00F993',
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  research_updates jsonb NOT NULL DEFAULT '[]'::jsonb,
  project_slugs jsonb NOT NULL DEFAULT '[]'::jsonb,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  needs_review boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. EXPERIMENTS TABLE
CREATE TABLE IF NOT EXISTS public.experiments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lab_division_id uuid REFERENCES public.lab_divisions(id) ON DELETE SET NULL,
  title text NOT NULL,
  code text NOT NULL,
  division_name text NOT NULL,
  summary text NOT NULL,
  status text NOT NULL DEFAULT 'ACTIVE EXPERIMENT',
  progress integer,
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  repository_url text,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  needs_review boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. SOLUTIONS TABLE
CREATE TABLE IF NOT EXISTS public.solutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  industry text NOT NULL,
  title text NOT NULL,
  problem text NOT NULL,
  solution text NOT NULL,
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  related_projects jsonb NOT NULL DEFAULT '[]'::jsonb,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  needs_review boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. OPEN SOURCE REPOSITORIES TABLE
CREATE TABLE IF NOT EXISTS public.open_source_repositories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  full_name text NOT NULL,
  description text NOT NULL,
  html_url text NOT NULL,
  language text NOT NULL DEFAULT 'TypeScript',
  topics jsonb NOT NULL DEFAULT '[]'::jsonb,
  featured boolean NOT NULL DEFAULT true,
  initiative_category text NOT NULL DEFAULT 'Core Engineering',
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  display_order integer NOT NULL DEFAULT 0,
  needs_review boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. RESEARCH IDEAS TABLE
CREATE TABLE IF NOT EXISTS public.research_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  problem text NOT NULL,
  proposed_approach text NOT NULL,
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'RESEARCH',
  future_possibilities text NOT NULL,
  documentation_notes text,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  display_order integer NOT NULL DEFAULT 0,
  needs_review boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 9. ACHIEVEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  organisation text NOT NULL,
  category text NOT NULL,
  date_label text NOT NULL,
  description text NOT NULL,
  certificate_image_url text,
  verification_url text,
  verified_record boolean NOT NULL DEFAULT true,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  display_order integer NOT NULL DEFAULT 0,
  needs_review boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 10. ARTICLES TABLE (JOURNAL)
CREATE TABLE IF NOT EXISTS public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL,
  content text NOT NULL,
  category text NOT NULL,
  author text NOT NULL DEFAULT 'Abiram Sureshbabu',
  author_role text NOT NULL DEFAULT 'Founder & Developer — Abiram Labs',
  cover_image text,
  reading_time_minutes integer NOT NULL DEFAULT 5,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  publication_status text NOT NULL DEFAULT 'PUBLISHED',
  display_order integer NOT NULL DEFAULT 0,
  needs_review boolean NOT NULL DEFAULT false,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_pub_status ON public.articles(publication_status);
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.articles(category);

-- 11. ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  enquiry_type text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'NEW',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);

-- 12. SITE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name text NOT NULL DEFAULT 'ABIRAM LABS',
  tagline text NOT NULL DEFAULT 'Ideas. Experiments. Products. Impact.',
  positioning text NOT NULL DEFAULT 'Independent Technology & Innovation Studio',
  hero_quote text NOT NULL DEFAULT 'We explore possibilities, engineer intelligent solutions, and turn ambitious ideas into working technology.',
  hero_supporting_text text NOT NULL DEFAULT 'An independent technology and innovation studio focused on building meaningful digital products through AI, software engineering and experimentation.',
  hero_image_url text,
  studio_philosophy_title text,
  studio_philosophy_body text,
  about_vision text,
  about_mission text,
  founder_name text NOT NULL DEFAULT 'Abiram Sureshbabu',
  founder_role text NOT NULL DEFAULT 'Founder & Developer — Abiram Labs',
  founder_headline text NOT NULL DEFAULT 'Aspiring AI Engineer & Full-Stack Developer',
  academic_degree text,
  academic_institution text,
  academic_period text,
  academic_score text,
  founder_experience jsonb NOT NULL DEFAULT '[]'::jsonb,
  founder_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  tech_stack_groups jsonb NOT NULL DEFAULT '[]'::jsonb,
  github_url text NOT NULL DEFAULT 'https://github.com/abiram795',
  linkedin_url text NOT NULL DEFAULT 'https://www.linkedin.com/in/abiram-sureshbabu/',
  portfolio_url text NOT NULL DEFAULT 'https://abiramsureshbabu-portfolio.cv/',
  hashnode_url text NOT NULL DEFAULT 'https://aianalyticsbyabiram.hashnode.dev/',
  seo_title text NOT NULL DEFAULT 'Abiram Labs — Ideas. Experiments. Products. Impact.',
  seo_description text NOT NULL DEFAULT 'Independent technology and innovation studio founded by Abiram Sureshbabu, building software products, AI systems, automation, and research prototypes.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 13. ACTIVITY LOGS TABLE
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_email text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES FOR SUPABASE DEPLOYMENTS
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.open_source_repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Published content only)
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (publication_status = 'PUBLISHED' AND published = true);
CREATE POLICY "Public read project images" ON public.project_images FOR SELECT USING (true);
CREATE POLICY "Public read lab divisions" ON public.lab_divisions FOR SELECT USING (publication_status = 'PUBLISHED');
CREATE POLICY "Public read experiments" ON public.experiments FOR SELECT USING (publication_status = 'PUBLISHED');
CREATE POLICY "Public read solutions" ON public.solutions FOR SELECT USING (publication_status = 'PUBLISHED');
CREATE POLICY "Public read open source repos" ON public.open_source_repositories FOR SELECT USING (publication_status = 'PUBLISHED');
CREATE POLICY "Public read research ideas" ON public.research_ideas FOR SELECT USING (publication_status = 'PUBLISHED');
CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (publication_status = 'PUBLISHED');
CREATE POLICY "Public read published articles" ON public.articles FOR SELECT USING (publication_status = 'PUBLISHED' AND published = true);
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT USING (true);

-- Public Insert Policy for Enquiries (No public read access to private enquiries)
CREATE POLICY "Public submit enquiries" ON public.enquiries FOR INSERT WITH CHECK (true);
