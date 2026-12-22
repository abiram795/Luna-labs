export function getOpenApiSpec(baseUrl: string) {
  return {
    openapi: '3.0.3',
    info: {
      title: 'LUNA DIGITAL LABS — Technology & Innovation Studio API',
      version: '2.1.0',
      description:
        'Official OpenAPI 3.0 specification for LUNA DIGITAL LABS. 100% database-driven API backed by Supabase PostgreSQL, Supabase Auth, Supabase Storage, and DRAFT / PUBLISHED / ARCHIVED publication workflow.',
      contact: {
        name: 'Abiram Sureshbabu — Founder & Developer',
        url: '',
      },
    },
    servers: [
      {
        url: baseUrl,
        description: 'LUNA DIGITAL LABS Production / Studio Server',
      },
    ],
    components: {
      securitySchemes: {
        SupabaseBearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description:
            'Supabase Auth JWT access token verified against the PostgreSQL profiles table (role = admin).',
        },
      },
      schemas: {
        EnquiryInput: {
          type: 'object',
          required: ['name', 'email', 'subject', 'enquiryType', 'message'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            subject: { type: 'string' },
            enquiryType: {
              type: 'string',
              enum: [
                'Product Collaboration',
                'Research Partnership',
                'Software Engineering',
                'Open Source',
                'General Enquiry',
              ],
            },
            message: { type: 'string' },
          },
        },
        AdminLoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', format: 'password' },
          },
        },
        ProjectInput: {
          type: 'object',
          required: ['name', 'shortDescription', 'category'],
          properties: {
            name: { type: 'string' },
            slug: { type: 'string' },
            shortDescription: { type: 'string' },
            fullDescription: { type: 'string' },
            category: { type: 'string' },
            thumbnailUrl: { type: 'string' },
            coverImage: { type: 'string' },
            screenshots: { type: 'array', items: { type: 'string' } },
            technologies: { type: 'array', items: { type: 'string' } },
            problemStatement: { type: 'string' },
            proposedSolution: { type: 'string' },
            keyFeatures: { type: 'array', items: { type: 'string' } },
            githubUrl: { type: 'string' },
            liveDemoUrl: { type: 'string' },
            videoDemoUrl: { type: 'string' },
            status: { type: 'string' },
            featured: { type: 'boolean' },
            publicationStatus: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'] },
            displayOrder: { type: 'integer' },
          },
        },
        StorageUploadInput: {
          type: 'object',
          required: ['bucket', 'fileName', 'mimeType', 'sizeBytes', 'dataUrl'],
          properties: {
            bucket: {
              type: 'string',
              enum: ['project-assets', 'article-assets', 'achievement-assets', 'founder-assets'],
            },
            fileName: { type: 'string' },
            mimeType: { type: 'string' },
            sizeBytes: { type: 'integer' },
            dataUrl: { type: 'string' },
          },
        },
      },
    },
    paths: {
      '/api/public/bootstrap': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch all published studio modules from PostgreSQL',
          responses: { '200': { description: 'Published platform snapshot' } },
        },
      },
      '/api/public/projects': {
        get: {
          tags: ['Public Data'],
          summary: 'Query published projects with search, category, status, sorting, and pagination',
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'status', in: 'query', schema: { type: 'string' } },
            {
              name: 'sort',
              in: 'query',
              schema: { type: 'string', enum: ['featured', 'recent', 'alphabetical', 'order'] },
            },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 9 } },
          ],
          responses: { '200': { description: 'Paginated published projects' } },
        },
      },
      '/api/public/projects/{slug}': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch a single published project by slug with gallery images',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Published project record' },
            '404': { description: 'Not found or unpublished' },
          },
        },
      },
      '/api/public/labs': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch published innovation lab divisions and active experiments',
          responses: { '200': { description: 'Published lab divisions and experiments' } },
        },
      },
      '/api/public/solutions': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch published industry solutions',
          responses: { '200': { description: 'Published solutions' } },
        },
      },
      '/api/public/open-source': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch published open-source repositories from PostgreSQL',
          responses: { '200': { description: 'Published repositories' } },
        },
      },
      '/api/public/research': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch published research vault entries',
          responses: { '200': { description: 'Published research entries' } },
        },
      },
      '/api/public/achievements': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch published achievements and verified credentials',
          responses: { '200': { description: 'Published achievements' } },
        },
      },
      '/api/public/articles': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch published journal articles',
          responses: { '200': { description: 'Published articles' } },
        },
      },
      '/api/public/articles/{slug}': {
        get: {
          tags: ['Public Data'],
          summary: 'Fetch a single published journal article by slug',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Published article' },
            '404': { description: 'Article not found' },
          },
        },
      },
      '/api/public/enquiries': {
        post: {
          tags: ['Public Enquiries'],
          summary: 'Submit a contact or collaboration enquiry to PostgreSQL',
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/EnquiryInput' } },
            },
          },
          responses: {
            '201': { description: 'Enquiry stored in PostgreSQL' },
            '400': { description: 'Validation error' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: 'Authenticate administrator and issue signed JWT token',
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AdminLoginInput' } },
            },
          },
          responses: {
            '200': { description: 'Authenticated session token and admin profile' },
            '401': { description: 'Invalid credentials' },
            '403': { description: 'Unauthorized role' },
          },
        },
      },
      '/api/auth/session': {
        get: {
          tags: ['Authentication'],
          summary: 'Verify active session token and admin role',
          security: [{ SupabaseBearerAuth: [] }],
          responses: {
            '200': { description: 'Active administrator session' },
            '401': { description: 'Invalid or expired token' },
          },
        },
      },
      '/api/auth/password': {
        put: {
          tags: ['Authentication'],
          summary: 'Update administrator password',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '200': { description: 'Password updated' } },
        },
      },
      '/api/admin/overview': {
        get: {
          tags: ['Admin Dashboard'],
          summary: 'Fetch all content records (including DRAFT & ARCHIVED) and real database metrics',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '200': { description: 'Admin dashboard data and metrics' } },
        },
      },
      '/api/admin/storage/upload': {
        post: {
          tags: ['Supabase Storage'],
          summary: 'Upload asset to Supabase Storage bucket',
          security: [{ SupabaseBearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/StorageUploadInput' } },
            },
          },
          responses: { '201': { description: 'Asset uploaded' } },
        },
      },
      '/api/admin/storage/delete': {
        post: {
          tags: ['Supabase Storage'],
          summary: 'Delete asset from Supabase Storage bucket',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '200': { description: 'Asset deleted' } },
        },
      },
      '/api/admin/projects': {
        post: {
          tags: ['Admin Projects'],
          summary: 'Create a project with full metadata, screenshots, and DRAFT/PUBLISHED/ARCHIVED status',
          security: [{ SupabaseBearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ProjectInput' } },
            },
          },
          responses: { '201': { description: 'Project created' } },
        },
      },
      '/api/admin/projects/{id}': {
        put: {
          tags: ['Admin Projects'],
          summary: 'Update project metadata, publication status, screenshots, and display order',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Project updated' } },
        },
        delete: {
          tags: ['Admin Projects'],
          summary: 'Delete a project record',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Project deleted' } },
        },
      },
      '/api/admin/labs': {
        post: {
          tags: ['Admin Labs & Experiments'],
          summary: 'Create a lab division',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Lab division created' } },
        },
      },
      '/api/admin/labs/{id}': {
        put: {
          tags: ['Admin Labs & Experiments'],
          summary: 'Update a lab division',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Lab division updated' } },
        },
        delete: {
          tags: ['Admin Labs & Experiments'],
          summary: 'Delete a lab division',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Lab division deleted' } },
        },
      },
      '/api/admin/experiments': {
        post: {
          tags: ['Admin Labs & Experiments'],
          summary: 'Create an experiment',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Experiment created' } },
        },
      },
      '/api/admin/experiments/{id}': {
        put: {
          tags: ['Admin Labs & Experiments'],
          summary: 'Update an experiment',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Experiment updated' } },
        },
        delete: {
          tags: ['Admin Labs & Experiments'],
          summary: 'Delete an experiment',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Experiment deleted' } },
        },
      },
      '/api/admin/solutions': {
        post: {
          tags: ['Admin Solutions'],
          summary: 'Create a solution',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Solution created' } },
        },
      },
      '/api/admin/solutions/{id}': {
        put: {
          tags: ['Admin Solutions'],
          summary: 'Update a solution',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Solution updated' } },
        },
        delete: {
          tags: ['Admin Solutions'],
          summary: 'Delete a solution',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Solution deleted' } },
        },
      },
      '/api/admin/open-source': {
        post: {
          tags: ['Admin Open Source'],
          summary: 'Create an open-source repository record',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Repository created' } },
        },
      },
      '/api/admin/open-source/{id}': {
        put: {
          tags: ['Admin Open Source'],
          summary: 'Update an open-source repository record',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Repository updated' } },
        },
        delete: {
          tags: ['Admin Open Source'],
          summary: 'Delete an open-source repository record',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Repository deleted' } },
        },
      },
      '/api/admin/research': {
        post: {
          tags: ['Admin Research'],
          summary: 'Create a research vault entry',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Research entry created' } },
        },
      },
      '/api/admin/research/{id}': {
        put: {
          tags: ['Admin Research'],
          summary: 'Update a research vault entry',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Research entry updated' } },
        },
        delete: {
          tags: ['Admin Research'],
          summary: 'Delete a research vault entry',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Research entry deleted' } },
        },
      },
      '/api/admin/achievements': {
        post: {
          tags: ['Admin Achievements'],
          summary: 'Create an achievement or credential',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Achievement created' } },
        },
      },
      '/api/admin/achievements/{id}': {
        put: {
          tags: ['Admin Achievements'],
          summary: 'Update an achievement or credential',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Achievement updated' } },
        },
        delete: {
          tags: ['Admin Achievements'],
          summary: 'Delete an achievement or credential',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Achievement deleted' } },
        },
      },
      '/api/admin/articles': {
        post: {
          tags: ['Admin Journal'],
          summary: 'Create a journal article',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '201': { description: 'Article created' } },
        },
      },
      '/api/admin/articles/{id}': {
        put: {
          tags: ['Admin Journal'],
          summary: 'Update a journal article',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Article updated' } },
        },
        delete: {
          tags: ['Admin Journal'],
          summary: 'Delete a journal article',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Article deleted' } },
        },
      },
      '/api/admin/enquiries/{id}': {
        put: {
          tags: ['Admin Enquiries'],
          summary: 'Update enquiry status',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Enquiry updated' } },
        },
        delete: {
          tags: ['Admin Enquiries'],
          summary: 'Delete enquiry',
          security: [{ SupabaseBearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Enquiry deleted' } },
        },
      },
      '/api/admin/settings': {
        put: {
          tags: ['Admin Settings'],
          summary: 'Update global website, founder, academic, and SEO settings',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '200': { description: 'Settings updated' } },
        },
      },
      '/api/admin/profile': {
        put: {
          tags: ['Admin Profile'],
          summary: 'Update administrator profile and avatar',
          security: [{ SupabaseBearerAuth: [] }],
          responses: { '200': { description: 'Profile updated' } },
        },
      },
    },
  };
}

export function getSwaggerHtml(specUrl = '/api/openapi.json'): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>LUNA DIGITAL LABS — OpenAPI & Swagger Documentation</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css" />
    <style>
      body { margin: 0; background: #080B0D; color: #F4F7F5; font-family: system-ui, sans-serif; }
      .topbar-header { background: #13141F; border-bottom: 1px solid rgba(0, 249, 147, 0.25); padding: 16px 28px; display: flex; align-items: center; justify-content: space-between; }
      .topbar-title { font-weight: 700; font-size: 16px; color: #FFFFFF; letter-spacing: -0.01em; }
      .topbar-sub { font-family: monospace; font-size: 12px; color: #00F993; }
      .topbar-link { color: #00F993; text-decoration: none; font-size: 13px; font-weight: 600; }
      #swagger-ui { background: #F4F7F5; padding-bottom: 40px; }
    </style>
  </head>
  <body>
    <div class="topbar-header">
      <div>
        <div class="topbar-title">LUNA DIGITAL LABS — API &amp; SUPABASE ARCHITECTURE</div>
        <div class="topbar-sub">OpenAPI 3.0.3 · Supabase PostgreSQL · Auth · Storage · Publication Workflow</div>
      </div>
      <div style="display:flex;gap:16px;align-items:center;">
        <a class="topbar-link" href="/api/openapi.json" target="_blank">Raw OpenAPI JSON</a>
        <a class="topbar-link" href="/">← Return to LUNA DIGITAL LABS</a>
      </div>
    </div>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function() {
        window.ui = SwaggerUIBundle({
          url: "${specUrl}",
          dom_id: '#swagger-ui',
          deepLinking: true,
          presets: [SwaggerUIBundle.presets.apis],
          layout: "BaseLayout"
        });
      };
    </script>
  </body>
</html>`;
}
