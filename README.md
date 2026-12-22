# ABIRAM LABS — Ideas. Experiments. Products. Impact.

Independent Technology & Innovation Studio founded by **Abiram Sureshbabu** (`Founder & Developer — Abiram Labs`).

## 1. Architecture & Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend & Database**: Express full-stack server with **Supabase PostgreSQL** (`drizzle-orm`, `pg` pool) and `@supabase/supabase-js` client integration (Zero Firebase backend dependencies)
- **Authentication**: **Supabase Authentication** with database-backed `public.profiles` role verification (`role = 'admin'`) and Row-Level Security (RLS)
- **Storage**: **Supabase Storage** buckets (`project-assets`, `article-assets`, `achievement-assets`, `founder-assets`) with upload, preview, update, and delete support
- **API Documentation**: Interactive **Swagger / OpenAPI 3.0.3** documentation at `/api/docs` and raw specification at `/api/openapi.json`

## 2. Environment Variables (`.env.example`)
Copy `.env.example` to `.env`:
```env
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-public-key"
ADMIN_EMAIL="abiramsureshbabu@gmail.com"
ADMIN_INITIAL_PASSWORD="your-initial-admin-password"
ADMIN_SESSION_SECRET="your-random-256-bit-session-secret"
```
Never expose the Supabase `service_role` key in frontend code.

## 3. Database & Storage Setup Instructions
1. Open your Supabase SQL Editor or PostgreSQL client.
2. Execute the complete SQL script located at `/supabase_setup.sql`.
3. This creates all 13 tables (`profiles`, `projects`, `project_images`, `lab_divisions`, `experiments`, `solutions`, `open_source_repositories`, `research_ideas`, `achievements`, `articles`, `enquiries`, `site_settings`, `activity_logs`) with UUID primary keys, Row-Level Security (RLS) policies, and storage buckets (`project-assets`, `article-assets`, `achievement-assets`, `founder-assets`).

## 4. Admin Account Setup & Swagger API Docs
1. Navigate to `/admin/login` and sign in with your Supabase administrator email (`abiramsureshbabu@gmail.com`) and password.
2. Only users with `role = 'admin'` in `public.profiles` are authorized to access `/admin` or invoke protected `/api/admin/*` routes.
3. Visit `/api/docs` to inspect and test all public, authentication, admin CRUD, and storage endpoints via Swagger UI.

## 5. Development & Deployment
```bash
npm install
npm run dev      # Starts full-stack server on port 3000
npm run build    # Production build (Vercel-compatible & static hosting ready)
```
For optional static frontend hosting via Firebase Hosting (with Supabase as the backend), use the included `/firebase.json` pointing to `dist` with SPA rewrite rules (`"**" -> "/index.html"`).
