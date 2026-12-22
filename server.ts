import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseAdmin, getSupabaseConfigStatus } from './src/lib/supabaseAdmin.ts';
import {
  getFullPlatformSnapshot,
  getAdminDashboardData,
  queryPublishedProjects,
  getPublishedProjectBySlug,
  getPublishedArticleBySlug,
  logAdminActivity,
  mapProject,
  mapProjectImage,
  mapLabDivision,
  mapExperiment,
  mapSolution,
  mapOpenSourceRepo,
  mapResearchIdea,
  mapAchievement,
  mapArticle,
  mapEnquiry,
  mapSiteSettings,
  mapProfile,
} from './src/db/repository.ts';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import {
  validateEnquiryInput,
  validateStorageUpload,
  generateSlug,
  normalizePublicationStatus,
} from './src/utils/platformLogic.ts';
import { getOpenApiSpec, getSwaggerHtml } from './src/openapi.ts';

async function startServer() {
  const { configured, missing } = getSupabaseConfigStatus();
  if (!configured) {
    console.error(
      `[Startup Error] Missing required Supabase environment variables: ${missing.join(', ')}`
    );
    console.error('Please configure them in your .env file (see .env.example).');
    process.exit(1);
  }

  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '8mb' }));

  // ============================================================================
  // SWAGGER / OPENAPI 3.0 DOCUMENTATION ENDPOINTS (/docs & /api/docs)
  // ============================================================================
  app.get('/api/openapi.json', (_req, res) => {
    const baseUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    res.json(getOpenApiSpec(baseUrl));
  });

  app.get('/api/docs', (_req, res) => {
    res.type('text/html').send(getSwaggerHtml('/api/openapi.json'));
  });

  app.get('/docs', (_req, res) => {
    res.type('text/html').send(getSwaggerHtml('/api/openapi.json'));
  });

  // ============================================================================
  // SEO & DISCOVERY ROUTES (robots.txt & sitemap.xml)
  // ============================================================================
  app.get('/robots.txt', (_req, res) => {
    const baseUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const baseUrl = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
      const snapshot = await getFullPlatformSnapshot(false);
      const staticRoutes = [
        '/',
        '/products',
        '/labs',
        '/solutions',
        '/open-source',
        '/research',
        '/achievements',
        '/journal',
        '/about',
      ];
      const projectUrls = snapshot.projects.map((p) => `/products/${p.slug}`);
      const articleUrls = snapshot.articles.map((a) => `/journal/${a.slug}`);
      const allUrls = [...staticRoutes, ...projectUrls, ...articleUrls];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${baseUrl}${u}</loc>
    <changefreq>weekly</changefreq>
    <priority>${u === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
      res.type('application/xml').send(xml);
    } catch {
      res.status(500).send('Error generating sitemap');
    }
  });

  // ============================================================================
  // PUBLIC DATABASE-DRIVEN READ & ENQUIRY ENDPOINTS
  // ============================================================================
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const data = await getFullPlatformSnapshot(false);
      res.json(data);
    } catch (error: any) {
      console.error('Failed to load public bootstrap:', error);
      res.status(500).json({ error: error.message || 'Database unavailable' });
    }
  });

  app.get('/api/public/projects', async (req, res) => {
    try {
      const { search, category, status, sort, page, limit } = req.query;
      const result = await queryPublishedProjects({
        search: typeof search === 'string' ? search : undefined,
        category: typeof category === 'string' ? category : undefined,
        status: typeof status === 'string' ? status : undefined,
        sort:
          sort === 'recent' ||
          sort === 'featured' ||
          sort === 'alphabetical' ||
          sort === 'order'
            ? sort
            : 'order',
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 12,
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to query projects' });
    }
  });

  app.get('/api/public/projects/:slug', async (req, res) => {
    try {
      const result = await getPublishedProjectBySlug(req.params.slug);
      if (!result) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load project' });
    }
  });

  app.get('/api/public/labs', async (_req, res) => {
    try {
      const snapshot = await getFullPlatformSnapshot(false);
      res.json({
        labDivisions: snapshot.labDivisions,
        experiments: snapshot.experiments,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load labs' });
    }
  });

  app.get('/api/public/solutions', async (_req, res) => {
    try {
      const snapshot = await getFullPlatformSnapshot(false);
      res.json({ items: snapshot.solutions });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load solutions' });
    }
  });

  app.get('/api/public/open-source', async (_req, res) => {
    try {
      const snapshot = await getFullPlatformSnapshot(false);
      res.json({ items: snapshot.openSourceRepositories });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load repositories' });
    }
  });

  app.get('/api/public/research', async (_req, res) => {
    try {
      const snapshot = await getFullPlatformSnapshot(false);
      res.json({ items: snapshot.researchIdeas });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load research' });
    }
  });

  app.get('/api/public/achievements', async (_req, res) => {
    try {
      const snapshot = await getFullPlatformSnapshot(false);
      res.json({
        items: snapshot.achievements,
        settings: snapshot.settings,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load achievements' });
    }
  });

  app.get('/api/public/articles', async (_req, res) => {
    try {
      const snapshot = await getFullPlatformSnapshot(false);
      res.json({ items: snapshot.articles });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load articles' });
    }
  });

  app.get('/api/public/articles/:slug', async (req, res) => {
    try {
      const article = await getPublishedArticleBySlug(req.params.slug);
      if (!article) {
        return res.status(404).json({ error: 'Article not found' });
      }
      const snapshot = await getFullPlatformSnapshot(false);
      const related = snapshot.articles.filter((a) => a.slug !== article.slug).slice(0, 3);
      res.json({ article, related });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load article' });
    }
  });

  app.post('/api/public/enquiries', async (req, res) => {
    try {
      const { name, email, subject, enquiryType, message } = req.body || {};
      const validation = validateEnquiryInput({
        name: String(name || ''),
        email: String(email || ''),
        subject: String(subject || ''),
        enquiryType: String(enquiryType || ''),
        message: String(message || ''),
      });

      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('enquiries')
        .insert({
          name: String(name).trim(),
          email: String(email).trim(),
          subject: String(subject).trim(),
          enquiry_type: String(enquiryType || 'General Inquiry').trim(),
          message: String(message).trim(),
          is_read: false,
          status: 'NEW',
        })
        .select('*')
        .single();

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      res.status(201).json({ ok: true, enquiry: mapEnquiry(created) });
    } catch (error: any) {
      console.error('Enquiry submission failed:', error);
      res.status(500).json({ error: 'Failed to store enquiry.' });
    }
  });

  // ============================================================================
  // SUPABASE AUTHENTICATION ENDPOINTS
  // ============================================================================
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const { url, anonKey } = getSupabaseConfigStatus();
      if (!url || !anonKey) {
        return res.status(503).json({ error: 'Supabase Auth is not configured.' });
      }

      const supabaseAuth = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data: authData, error: authError } = await supabaseAuth.auth.signInWithPassword({
        email: String(email).trim().toLowerCase(),
        password: String(password),
      });

      if (authError || !authData.session || !authData.user) {
        return res.status(401).json({ error: authError?.message || 'Invalid credentials.' });
      }

      const supabaseAdmin = getSupabaseAdmin();
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('email', (authData.user.email || '').toLowerCase())
        .limit(1)
        .single();

      if (profileError || !profile || profile.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden: Administrator role required.' });
      }

      await logAdminActivity(profile.email, 'ADMIN_LOGIN', 'auth', profile.uid, 'Signed in via Supabase Auth');

      res.json({
        accessToken: authData.session.access_token,
        expiresAt: authData.session.expires_at ? authData.session.expires_at * 1000 : Date.now() + 3600_000,
        user: mapProfile(profile),
        provider: 'supabase-cloud',
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Authentication service error.' });
    }
  });

  app.get('/api/auth/session', requireAuth, async (req: AuthRequest, res) => {
    res.json({
      authenticated: true,
      user: req.user,
    });
  });

  app.put('/api/auth/password', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { newPassword } = req.body || {};
      if (!newPassword || String(newPassword).length < 8) {
        return res.status(400).json({ error: 'New password must be at least 8 characters.' });
      }

      const supabaseAdmin = getSupabaseAdmin();
      const { error } = await supabaseAdmin.auth.admin.updateUserById(req.user!.uid, {
        password: String(newPassword),
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      await logAdminActivity(req.user!.email, 'UPDATE_PASSWORD', 'auth', req.user!.uid, 'Updated admin password');
      res.json({ ok: true, message: 'Password updated successfully.' });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update password.' });
    }
  });

  // ============================================================================
  // PROTECTED ADMIN CRUD ENDPOINTS
  // ============================================================================
  app.get('/api/admin/overview', requireAuth, async (_req: AuthRequest, res) => {
    try {
      const data = await getAdminDashboardData();
      res.json(data);
    } catch (error: any) {
      console.error('Admin overview failed:', error);
      res.status(500).json({ error: error.message || 'Failed to load admin overview' });
    }
  });

  // Supabase Storage Bucket Upload & Delete Endpoints
  app.post('/api/admin/storage/upload', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { bucket, fileName, mimeType, sizeBytes, dataUrl } = req.body || {};
      const check = validateStorageUpload({
        bucket: String(bucket || ''),
        mimeType: String(mimeType || ''),
        sizeBytes: Number(sizeBytes || 0),
      });

      if (!check.valid) {
        return res.status(400).json({ error: check.error });
      }
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
        return res.status(400).json({ error: 'Valid file payload required.' });
      }

      const base64Part = dataUrl.split(',')[1];
      if (!base64Part) {
        return res.status(400).json({ error: 'Malformed base64 data URL.' });
      }
      const buffer = Buffer.from(base64Part, 'base64');

      const objectPath = `${Date.now()}_${String(fileName || 'asset').replace(
        /[^a-zA-Z0-9._-]/g,
        '_'
      )}`;

      const supabase = getSupabaseAdmin();
      const { error: uploadError } = await supabase.storage
        .from(String(bucket))
        .upload(objectPath, buffer, {
          contentType: String(mimeType),
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        return res.status(500).json({ error: `Storage upload failed: ${uploadError.message}` });
      }

      const { data: publicUrlData } = supabase.storage
        .from(String(bucket))
        .getPublicUrl(objectPath);

      await logAdminActivity(
        req.user?.email || 'admin',
        'UPLOAD_ASSET',
        String(bucket),
        objectPath,
        `Uploaded ${mimeType} (${Math.round(Number(sizeBytes) / 1024)} KB) to bucket ${bucket}`
      );

      res.status(201).json({
        bucket,
        fileName,
        objectPath,
        publicUrl: publicUrlData.publicUrl,
      });
    } catch (error: any) {
      console.error('Storage upload failed:', error);
      res.status(500).json({ error: 'Failed to process storage upload.' });
    }
  });

  const handleStorageDelete = async (req: AuthRequest, res: express.Response) => {
    try {
      const { bucket, objectPath } = req.body || {};
      if (!bucket || !objectPath) {
        return res.status(400).json({ error: 'bucket and objectPath are required.' });
      }

      const supabase = getSupabaseAdmin();
      const { error } = await supabase.storage.from(String(bucket)).remove([String(objectPath)]);
      if (error) {
        return res.status(500).json({ error: `Storage delete failed: ${error.message}` });
      }

      await logAdminActivity(
        req.user?.email || 'admin',
        'DELETE_ASSET',
        String(bucket),
        String(objectPath),
        `Removed asset ${objectPath} from bucket ${bucket}`
      );
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete asset' });
    }
  };
  app.delete('/api/admin/storage/delete', requireAuth, handleStorageDelete);
  app.post('/api/admin/storage/delete', requireAuth, handleStorageDelete);

  // PROJECTS CRUD + GALLERY IMAGES
  app.post('/api/admin/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      if (!b.name || !b.shortDescription) {
        return res.status(400).json({ error: 'Project name and short description are required.' });
      }

      const slug = b.slug ? generateSlug(b.slug) : generateSlug(b.name);
      const publicationStatus = normalizePublicationStatus(b.publicationStatus);
      const published = publicationStatus === 'PUBLISHED';

      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('projects')
        .insert({
          slug,
          name: String(b.name).trim(),
          short_description: String(b.shortDescription).trim(),
          full_description: b.fullDescription || null,
          category: b.category || 'AI',
          technologies: Array.isArray(b.technologies) ? b.technologies : [],
          status: b.status || 'IN DEVELOPMENT',
          publication_status: publicationStatus,
          published,
          featured: Boolean(b.featured),
          needs_review: Boolean(b.needsReview),
          demo_url: b.demoUrl || null,
          github_url: b.githubUrl || null,
          external_url: b.externalUrl || null,
          thumbnail_url: b.thumbnailUrl || null,
          problem_statement: b.problemStatement || null,
          architecture_overview: b.architectureOverview || null,
          key_features: Array.isArray(b.keyFeatures) ? b.keyFeatures : [],
          future_roadmap: b.futureRoadmap || null,
        })
        .select('*')
        .single();

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      let gallery: any[] = [];
      if (Array.isArray(b.galleryImages) && b.galleryImages.length > 0) {
        const imgPayload = b.galleryImages.map((img: any, idx: number) => ({
          project_id: created.id,
          image_url: img.imageUrl,
          caption: img.caption || null,
          display_order: idx,
        }));
        const { data: insertedImgs } = await supabase
          .from('project_images')
          .insert(imgPayload)
          .select('*');
        gallery = (insertedImgs || []).map(mapProjectImage);
      }

      await logAdminActivity(req.user!.email, 'CREATE_PROJECT', 'projects', created.id, created.name);
      res.status(201).json({ project: mapProject(created), images: gallery });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create project' });
    }
  });

  app.put('/api/admin/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const publicationStatus = normalizePublicationStatus(b.publicationStatus);
      const published = publicationStatus === 'PUBLISHED';

      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('projects')
        .update({
          slug: b.slug ? generateSlug(b.slug) : undefined,
          name: b.name,
          short_description: b.shortDescription,
          full_description: b.fullDescription ?? null,
          category: b.category,
          technologies: Array.isArray(b.technologies) ? b.technologies : [],
          status: b.status,
          publication_status: publicationStatus,
          published,
          featured: Boolean(b.featured),
          needs_review: Boolean(b.needsReview),
          demo_url: b.demoUrl ?? null,
          github_url: b.githubUrl ?? null,
          external_url: b.externalUrl ?? null,
          thumbnail_url: b.thumbnailUrl ?? null,
          problem_statement: b.problemStatement ?? null,
          architecture_overview: b.architectureOverview ?? null,
          key_features: Array.isArray(b.keyFeatures) ? b.keyFeatures : [],
          future_roadmap: b.futureRoadmap ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) {
        return res.status(404).json({ error: error?.message || 'Project not found' });
      }

      if (Array.isArray(b.galleryImages)) {
        await supabase.from('project_images').delete().eq('project_id', req.params.id);
        if (b.galleryImages.length > 0) {
          await supabase.from('project_images').insert(
            b.galleryImages.map((img: any, idx: number) => ({
              project_id: req.params.id,
              image_url: img.imageUrl,
              caption: img.caption || null,
              display_order: idx,
            }))
          );
        }
      }

      await logAdminActivity(req.user!.email, 'UPDATE_PROJECT', 'projects', updated.id, updated.name);
      res.json({ project: mapProject(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update project' });
    }
  });

  app.delete('/api/admin/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { data: deleted, error } = await supabase
        .from('projects')
        .delete()
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !deleted) {
        return res.status(404).json({ error: error?.message || 'Project not found' });
      }
      await logAdminActivity(req.user!.email, 'DELETE_PROJECT', 'projects', req.params.id, deleted.name);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete project' });
    }
  });

  // LAB DIVISIONS CRUD
  app.post('/api/admin/labs', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      if (!b.name || !String(b.name).trim()) {
        return res.status(400).json({ error: 'Division name is required.' });
      }
      const supabase = getSupabaseAdmin();
      const baseSlug = generateSlug(b.slug || b.name) || `lab-${Date.now()}`;
      let slug = baseSlug;
      let suffix = 2;
      while (true) {
        const { data: existing } = await supabase
          .from('lab_divisions')
          .select('id')
          .eq('slug', slug)
          .limit(1);
        if (!existing || existing.length === 0) break;
        slug = `${baseSlug}-${suffix++}`;
      }

      const { data: created, error } = await supabase
        .from('lab_divisions')
        .insert({
          slug,
          code: b.code || '01',
          name: String(b.name).trim(),
          tagline: b.tagline,
          description: b.description,
          technologies: Array.isArray(b.technologies) ? b.technologies : [],
          publication_status: normalizePublicationStatus(b.publicationStatus),
          needs_review: Boolean(b.needsReview),
          display_order: Number(b.displayOrder || 0),
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_LAB', 'lab_divisions', created.id, created.name);
      res.status(201).json({ item: mapLabDivision(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create lab division' });
    }
  });

  app.put('/api/admin/labs/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('lab_divisions')
        .update({
          slug: b.slug ? generateSlug(b.slug) : b.name ? generateSlug(b.name) : undefined,
          code: b.code,
          name: b.name,
          tagline: b.tagline,
          description: b.description,
          technologies: Array.isArray(b.technologies) ? b.technologies : [],
          publication_status: normalizePublicationStatus(b.publicationStatus),
          needs_review: Boolean(b.needsReview),
          display_order: Number(b.displayOrder || 0),
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Lab division not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_LAB', 'lab_divisions', updated.id, updated.name);
      res.json({ item: mapLabDivision(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update lab division' });
    }
  });

  app.delete('/api/admin/labs/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('lab_divisions').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_LAB', 'lab_divisions', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete lab division' });
    }
  });

  // EXPERIMENTS CRUD
  app.post('/api/admin/experiments', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const divisionRef = String(b.divisionName || b.divisionCode || '').trim();
      if (!divisionRef) {
        return res.status(400).json({ error: 'Lab division is required.' });
      }
      const { data: divRows } = await supabase
        .from('lab_divisions')
        .select('name, code')
        .or(`name.eq.${divisionRef},code.eq.${divisionRef}`)
        .limit(1);
      const resolvedDivisionName =
        divRows && divRows.length > 0 ? divRows[0].name : divisionRef;

      const { data: created, error } = await supabase
        .from('experiments')
        .insert({
          code: b.code || 'EXP-01',
          title: b.title,
          division_name: resolvedDivisionName,
          summary: b.summary,
          status: b.status || 'ACTIVE EXPERIMENT',
          publication_status: normalizePublicationStatus(b.publicationStatus),
          needs_review: Boolean(b.needsReview),
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_EXPERIMENT', 'experiments', created.id, created.title);
      res.status(201).json({ item: mapExperiment(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create experiment' });
    }
  });

  app.put('/api/admin/experiments/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const divisionRef = String(b.divisionName || b.divisionCode || '').trim();
      let divisionName: string | undefined = divisionRef || undefined;
      if (divisionRef) {
        const { data: divRows } = await supabase
          .from('lab_divisions')
          .select('name')
          .or(`name.eq.${divisionRef},code.eq.${divisionRef}`)
          .limit(1);
        if (divRows && divRows.length > 0) {
          divisionName = divRows[0].name;
        }
      }
      const { data: updated, error } = await supabase
        .from('experiments')
        .update({
          code: b.code,
          title: b.title,
          ...(divisionName ? { division_name: divisionName } : {}),
          summary: b.summary,
          status: b.status,
          publication_status: normalizePublicationStatus(b.publicationStatus),
          needs_review: Boolean(b.needsReview),
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Experiment not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_EXPERIMENT', 'experiments', updated.id, updated.title);
      res.json({ item: mapExperiment(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update experiment' });
    }
  });

  app.delete('/api/admin/experiments/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('experiments').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_EXPERIMENT', 'experiments', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete experiment' });
    }
  });

  // SOLUTIONS CRUD
  app.post('/api/admin/solutions', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('solutions')
        .insert({
          industry: b.industry,
          title: b.title,
          problem: b.problem,
          solution: b.solution,
          display_order: Number(b.displayOrder || 0),
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_SOLUTION', 'solutions', created.id, created.title);
      res.status(201).json({ item: mapSolution(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create solution' });
    }
  });

  app.put('/api/admin/solutions/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('solutions')
        .update({
          industry: b.industry,
          title: b.title,
          problem: b.problem,
          solution: b.solution,
          display_order: Number(b.displayOrder || 0),
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Solution not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_SOLUTION', 'solutions', updated.id, updated.title);
      res.json({ item: mapSolution(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update solution' });
    }
  });

  app.delete('/api/admin/solutions/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('solutions').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_SOLUTION', 'solutions', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete solution' });
    }
  });

  // OPEN SOURCE REPOSITORIES CRUD
  app.post('/api/admin/open-source', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('open_source_repositories')
        .insert({
          name: b.name,
          description: b.description,
          language: b.language || 'TypeScript',
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_REPO', 'open_source_repositories', created.id, created.name);
      res.status(201).json({ item: mapOpenSourceRepo(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create repository' });
    }
  });

  app.put('/api/admin/open-source/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('open_source_repositories')
        .update({
          name: b.name,
          description: b.description,
          language: b.language,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Repository not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_REPO', 'open_source_repositories', updated.id, updated.name);
      res.json({ item: mapOpenSourceRepo(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update repository' });
    }
  });

  app.delete('/api/admin/open-source/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('open_source_repositories').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_REPO', 'open_source_repositories', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete repository' });
    }
  });

  // RESEARCH IDEAS CRUD
  app.post('/api/admin/research', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('research_ideas')
        .insert({
          title: b.title,
          description: b.description,
          proposed_approach: b.proposedApproach,
          status: b.status || 'RESEARCHING',
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_RESEARCH', 'research_ideas', created.id, created.title);
      res.status(201).json({ item: mapResearchIdea(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create research idea' });
    }
  });

  app.put('/api/admin/research/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('research_ideas')
        .update({
          title: b.title,
          description: b.description,
          proposed_approach: b.proposedApproach,
          status: b.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Research idea not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_RESEARCH', 'research_ideas', updated.id, updated.title);
      res.json({ item: mapResearchIdea(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update research idea' });
    }
  });

  app.delete('/api/admin/research/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('research_ideas').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_RESEARCH', 'research_ideas', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete research idea' });
    }
  });

  // ACHIEVEMENTS CRUD
  app.post('/api/admin/achievements', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('achievements')
        .insert({
          title: b.title,
          organisation: b.organisation,
          category: b.category || 'CERTIFICATION',
          date_label: b.dateLabel,
          description: b.description,
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_ACHIEVEMENT', 'achievements', created.id, created.title);
      res.status(201).json({ item: mapAchievement(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create achievement' });
    }
  });

  app.put('/api/admin/achievements/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('achievements')
        .update({
          title: b.title,
          organisation: b.organisation,
          category: b.category,
          date_label: b.dateLabel,
          description: b.description,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Achievement not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_ACHIEVEMENT', 'achievements', updated.id, updated.title);
      res.json({ item: mapAchievement(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update achievement' });
    }
  });

  app.delete('/api/admin/achievements/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('achievements').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_ACHIEVEMENT', 'achievements', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete achievement' });
    }
  });

  // ARTICLES CRUD
  app.post('/api/admin/articles', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const slug = b.slug ? generateSlug(b.slug) : generateSlug(b.title || 'article');
      const publicationStatus = normalizePublicationStatus(b.publicationStatus);
      const published = publicationStatus === 'PUBLISHED';

      const supabase = getSupabaseAdmin();
      const { data: created, error } = await supabase
        .from('articles')
        .insert({
          slug,
          title: b.title,
          category: b.category || 'Engineering',
          excerpt: b.excerpt,
          content: b.content,
          published,
          published_at: b.publishedAt ? new Date(b.publishedAt).toISOString() : new Date().toISOString(),
        })
        .select('*')
        .single();

      if (error) return res.status(400).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'CREATE_ARTICLE', 'articles', created.id, created.title);
      res.status(201).json({ item: mapArticle(created) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create article' });
    }
  });

  app.put('/api/admin/articles/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const publicationStatus = normalizePublicationStatus(b.publicationStatus);
      const published = publicationStatus === 'PUBLISHED';

      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('articles')
        .update({
          slug: b.slug ? generateSlug(b.slug) : undefined,
          title: b.title,
          category: b.category,
          excerpt: b.excerpt,
          content: b.content,
          published,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Article not found' });
      await logAdminActivity(req.user!.email, 'UPDATE_ARTICLE', 'articles', updated.id, updated.title);
      res.json({ item: mapArticle(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update article' });
    }
  });

  app.delete('/api/admin/articles/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('articles').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_ARTICLE', 'articles', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete article' });
    }
  });

  // ENQUIRIES MANAGEMENT
  app.put('/api/admin/enquiries/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('enquiries')
        .update({
          is_read: b.isRead !== undefined ? Boolean(b.isRead) : undefined,
          status: b.status || undefined,
        })
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error || !updated) return res.status(404).json({ error: 'Enquiry not found' });
      res.json({ item: mapEnquiry(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update enquiry' });
    }
  });

  app.delete('/api/admin/enquiries/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from('enquiries').delete().eq('id', req.params.id);
      if (error) return res.status(500).json({ error: error.message });
      await logAdminActivity(req.user!.email, 'DELETE_ENQUIRY', 'enquiries', req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete enquiry' });
    }
  });

  // SITE SETTINGS & FOUNDER PROFILE
  app.put('/api/admin/settings', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: existing } = await supabase.from('site_settings').select('id').limit(1);

      const payload = {
        brand_name: b.brandName,
        tagline: b.tagline,
        positioning: b.positioning,
        hero_quote: b.heroQuote,
        hero_supporting_text: b.heroSupportingText,
        founder_name: b.founderName,
        founder_role: b.founderRole,
        founder_headline: b.founderHeadline,
        github_url: b.githubUrl,
        linkedin_url: b.linkedinUrl,
        portfolio_url: b.portfolioUrl,
        hashnode_url: b.hashnodeUrl,
        seo_title: b.seoTitle,
        seo_description: b.seoDescription,
        updated_at: new Date().toISOString(),
      };

      let saved;
      if (!existing || existing.length === 0) {
        const { data, error } = await supabase.from('site_settings').insert(payload).select('*').single();
        if (error) return res.status(400).json({ error: error.message });
        saved = data;
      } else {
        const { data, error } = await supabase
          .from('site_settings')
          .update(payload)
          .eq('id', existing[0].id)
          .select('*')
          .single();
        if (error) return res.status(400).json({ error: error.message });
        saved = data;
      }

      await logAdminActivity(req.user!.email, 'UPDATE_SETTINGS', 'site_settings', saved.id);
      res.json({ settings: mapSiteSettings(saved) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update settings' });
    }
  });

  app.put('/api/admin/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const b = req.body || {};
      const supabase = getSupabaseAdmin();
      const { data: updated, error } = await supabase
        .from('profiles')
        .update({
          display_name: b.displayName || req.user!.displayName,
          designation: b.designation ?? req.user!.designation,
          avatar_url: b.avatarUrl ?? req.user!.avatarUrl,
          bio: b.bio ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.user!.id)
        .select('*')
        .single();

      if (error || !updated) {
        return res.status(400).json({ error: error?.message || 'Failed to update profile' });
      }
      await logAdminActivity(req.user!.email, 'UPDATE_PROFILE', 'profiles', updated.id);
      res.json({ profile: mapProfile(updated) });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update profile' });
    }
  });

  // ============================================================================
  // API 404 JSON GUARD (Prevent SPA HTML fallback on /api/*)
  // ============================================================================
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ============================================================================
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC ASSETS
  // ============================================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUNA DIGITAL LABS server running on http://localhost:${PORT}`);
  });
}

startServer();
