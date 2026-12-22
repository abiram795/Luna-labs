import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  integer,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';

// 1. profiles (Admin & Authenticated Users linked to Supabase Auth UID)
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  role: text('role').notNull().default('admin'), // 'admin' | 'viewer'
  avatarUrl: text('avatar_url'),
  designation: text('designation').default('Founder & Developer — Abiram Labs'),
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. projects (Products & Engineering Projects)
export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    shortDescription: text('short_description').notNull(),
    fullDescription: text('full_description'),
    category: text('category').notNull(), // 'AI' | 'Full Stack' | 'Web' | 'Mobile' | 'Automation' | 'Research'
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    status: text('status').notNull().default('Active Development'),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(true),
    publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
    displayOrder: integer('display_order').notNull().default(0),
    needsReview: boolean('needs_review').notNull().default(false),
    thumbnailUrl: text('thumbnail_url'),
    coverImage: text('cover_image'),
    liveDemoUrl: text('live_demo_url'),
    githubUrl: text('github_url'),
    videoDemoUrl: text('video_demo_url'),
    introduction: text('introduction'),
    problemStatement: text('problem_statement'),
    proposedSolution: text('proposed_solution'),
    keyFeatures: jsonb('key_features').$type<string[]>().notNull().default([]),
    architecture: text('architecture'),
    developmentJourney: text('development_journey'),
    challenges: text('challenges'),
    futureRoadmap: text('future_roadmap'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_projects_pub_status').on(table.publicationStatus),
    index('idx_projects_category').on(table.category),
    index('idx_projects_display_order').on(table.displayOrder),
  ]
);

// 3. project_images (Screenshots & visual gallery for projects)
export const projectImages = pgTable(
  'project_images',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    imageUrl: text('image_url').notNull(),
    caption: text('caption'),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_project_images_project_id').on(table.projectId)]
);

// 4. lab_divisions (Innovation Labs divisions)
export const labDivisions = pgTable('lab_divisions', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  description: text('description').notNull(),
  accentColor: text('accent_color').notNull().default('#00F993'),
  technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
  researchUpdates: jsonb('research_updates').$type<string[]>().notNull().default([]),
  projectSlugs: jsonb('project_slugs').$type<string[]>().notNull().default([]),
  publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  needsReview: boolean('needs_review').notNull().default(false),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. experiments (Active lab experiments & prototypes)
export const experiments = pgTable('experiments', {
  id: uuid('id').defaultRandom().primaryKey(),
  labDivisionId: uuid('lab_division_id').references(() => labDivisions.id, {
    onDelete: 'set null',
  }),
  title: text('title').notNull(),
  code: text('code').notNull(),
  divisionName: text('division_name').notNull(),
  summary: text('summary').notNull(),
  status: text('status').notNull().default('ACTIVE EXPERIMENT'), // 'ACTIVE EXPERIMENT' | 'PROTOTYPE' | 'VALIDATION' | 'COMPLETED'
  progress: integer('progress'), // Nullable — only shown when explicitly set in DB
  technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
  repositoryUrl: text('repository_url'),
  publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  needsReview: boolean('needs_review').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 6. solutions (Real-world industry technology solutions)
export const solutions = pgTable('solutions', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  industry: text('industry').notNull(),
  title: text('title').notNull(),
  problem: text('problem').notNull(),
  solution: text('solution').notNull(),
  technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
  benefits: jsonb('benefits').$type<string[]>().notNull().default([]),
  relatedProjects: jsonb('related_projects').$type<string[]>().notNull().default([]),
  publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  needsReview: boolean('needs_review').notNull().default(false),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 7. open_source_repositories (Featured & curated GitHub repositories)
export const openSourceRepositories = pgTable('open_source_repositories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  fullName: text('full_name').notNull(),
  description: text('description').notNull(),
  htmlUrl: text('html_url').notNull(),
  language: text('language').notNull().default('TypeScript'),
  topics: jsonb('topics').$type<string[]>().notNull().default([]),
  featured: boolean('featured').notNull().default(true),
  initiativeCategory: text('initiative_category').notNull().default('Core Engineering'),
  publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  displayOrder: integer('display_order').notNull().default(0),
  needsReview: boolean('needs_review').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 8. research_ideas (Digital Idea & Research Vault)
export const researchIdeas = pgTable('research_ideas', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  problem: text('problem').notNull(),
  proposedApproach: text('proposed_approach').notNull(),
  technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
  status: text('status').notNull().default('RESEARCH'), // 'IDEA' | 'RESEARCH' | 'PROTOTYPE' | 'EXPERIMENT' | 'COMPLETED'
  futurePossibilities: text('future_possibilities').notNull(),
  documentationNotes: text('documentation_notes'),
  publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  displayOrder: integer('display_order').notNull().default(0),
  needsReview: boolean('needs_review').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 9. achievements (Academic, Professional & Technical Milestones)
export const achievements = pgTable('achievements', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  organisation: text('organisation').notNull(),
  category: text('category').notNull(),
  dateLabel: text('date_label').notNull(),
  description: text('description').notNull(),
  certificateImageUrl: text('certificate_image_url'),
  verificationUrl: text('verification_url'),
  verifiedRecord: boolean('verified_record').notNull().default(true),
  publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  displayOrder: integer('display_order').notNull().default(0),
  needsReview: boolean('needs_review').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 10. articles (Journal publication articles)
export const articles = pgTable(
  'articles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    category: text('category').notNull(),
    author: text('author').notNull().default('Abiram Sureshbabu'),
    authorRole: text('author_role').notNull().default('Founder & Developer — Abiram Labs'),
    coverImage: text('cover_image'),
    readingTimeMinutes: integer('reading_time_minutes').notNull().default(5),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(true),
    publicationStatus: text('publication_status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
    displayOrder: integer('display_order').notNull().default(0),
    needsReview: boolean('needs_review').notNull().default(false),
    publishedAt: timestamp('published_at').defaultNow().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_articles_pub_status').on(table.publicationStatus),
    index('idx_articles_category').on(table.category),
  ]
);

// 11. enquiries (Contact & Collaboration messages)
export const enquiries = pgTable(
  'enquiries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    subject: text('subject').notNull(),
    enquiryType: text('enquiry_type').notNull(),
    message: text('message').notNull(),
    status: text('status').notNull().default('NEW'), // 'NEW' | 'READ' | 'IN_PROGRESS' | 'RESOLVED'
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_enquiries_status').on(table.status)]
);

// 12. site_settings (Global website, founder & SEO settings)
export const siteSettings = pgTable('site_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  brandName: text('brand_name').notNull().default('ABIRAM LABS'),
  tagline: text('tagline').notNull().default('Ideas. Experiments. Products. Impact.'),
  positioning: text('positioning')
    .notNull()
    .default('Independent Technology & Innovation Studio'),
  heroQuote: text('hero_quote')
    .notNull()
    .default(
      'We explore possibilities, engineer intelligent solutions, and turn ambitious ideas into working technology.'
    ),
  heroSupportingText: text('hero_supporting_text')
    .notNull()
    .default(
      'An independent technology and innovation studio focused on building meaningful digital products through AI, software engineering and experimentation.'
    ),
  heroImageUrl: text('hero_image_url'),
  studioPhilosophyTitle: text('studio_philosophy_title'),
  studioPhilosophyBody: text('studio_philosophy_body'),
  aboutVision: text('about_vision'),
  aboutMission: text('about_mission'),
  founderName: text('founder_name').notNull().default('Abiram Sureshbabu'),
  founderRole: text('founder_role').notNull().default('Founder & Developer — Abiram Labs'),
  founderHeadline: text('founder_headline')
    .notNull()
    .default('Aspiring AI Engineer & Full-Stack Developer'),
  academicDegree: text('academic_degree'),
  academicInstitution: text('academic_institution'),
  academicPeriod: text('academic_period'),
  academicScore: text('academic_score'),
  founderExperience: jsonb('founder_experience')
    .$type<{ period: string; role: string; organisation: string; summary: string }[]>()
    .notNull()
    .default([]),
  founderSkills: jsonb('founder_skills')
    .$type<{ category: string; items: string[] }[]>()
    .notNull()
    .default([]),
  techStackGroups: jsonb('tech_stack_groups')
    .$type<{ domain: string; tools: string }[]>()
    .notNull()
    .default([]),
  githubUrl: text('github_url').notNull().default('https://github.com/abiram795'),
  linkedinUrl: text('linkedin_url')
    .notNull()
    .default('https://www.linkedin.com/in/abiram-sureshbabu/'),
  portfolioUrl: text('portfolio_url')
    .notNull()
    .default('https://abiramsureshbabu-portfolio.cv/'),
  hashnodeUrl: text('hashnode_url')
    .notNull()
    .default('https://aianalyticsbyabiram.hashnode.dev/'),
  seoTitle: text('seo_title')
    .notNull()
    .default('Abiram Labs — Ideas. Experiments. Products. Impact.'),
  seoDescription: text('seo_description')
    .notNull()
    .default(
      'Independent technology and innovation studio founded by Abiram Sureshbabu, building software products, AI systems, automation, and research prototypes.'
    ),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 13. activity_logs (Real Admin audit log)
export const activityLogs = pgTable('activity_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
