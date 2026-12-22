-- Non-destructive migration to add missing columns across Admin Dashboard tables
-- Run in Supabase SQL Editor if you want these optional columns in your database.

ALTER TABLE public.lab_divisions
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.experiments
  ADD COLUMN IF NOT EXISTS division_code text,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.solutions
  ADD COLUMN IF NOT EXISTS capabilities jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.open_source_repositories
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Developer Tools',
  ADD COLUMN IF NOT EXISTS github_url text,
  ADD COLUMN IF NOT EXISTS stars integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.research_ideas
  ADD COLUMN IF NOT EXISTS domain text NOT NULL DEFAULT 'AI Research',
  ADD COLUMN IF NOT EXISTS problem_statement text,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS cover_image_url text,
  ADD COLUMN IF NOT EXISTS read_time text NOT NULL DEFAULT '5 min read',
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS needs_review boolean NOT NULL DEFAULT false;

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS hero_image_url text,
  ADD COLUMN IF NOT EXISTS founder_bio text,
  ADD COLUMN IF NOT EXISTS founder_location text,
  ADD COLUMN IF NOT EXISTS founder_email text,
  ADD COLUMN IF NOT EXISTS founder_avatar_url text,
  ADD COLUMN IF NOT EXISTS twitter_url text,
  ADD COLUMN IF NOT EXISTS founder_experience jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS founder_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tech_stack_groups jsonb NOT NULL DEFAULT '[]'::jsonb;
