import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import { isPubliclyPublished } from '../utils/platformLogic.ts';

function filterPublishedItems<T extends { publicationStatus?: string; published?: boolean }>(
  items: T[],
  includeUnpublished: boolean
): T[] {
  return includeUnpublished ? items : items.filter((item) => isPubliclyPublished(item));
}

function assertNoSupabaseError(error: { message: string } | null, context: string) {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

export function mapProfile(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    uid: row.uid,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    avatarUrl: row.avatar_url,
    designation: row.designation,
    bio: row.bio,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProject(row: any) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    category: row.category,
    technologies: row.technologies || [],
    status: row.status,
    publicationStatus: row.publication_status,
    published: row.published,
    featured: row.featured,
    needsReview: row.needs_review,
    demoUrl: row.demo_url,
    githubUrl: row.github_url,
    externalUrl: row.external_url,
    thumbnailUrl: row.thumbnail_url || row.cover_image || null,
    problemStatement: row.problem_statement,
    architectureOverview: row.architecture_overview,
    keyFeatures: row.key_features || [],
    futureRoadmap: row.future_roadmap,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProjectImage(row: any) {
  return {
    id: row.id,
    projectId: row.project_id,
    imageUrl: row.image_url,
    caption: row.caption,
    displayOrder: row.display_order,
    createdAt: row.created_at,
  };
}

export function mapLabDivision(row: any) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    technologies: row.technologies || [],
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapExperiment(row: any) {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    divisionCode: row.division_code,
    summary: row.summary,
    status: row.status,
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapSolution(row: any) {
  return {
    id: row.id,
    industry: row.industry,
    title: row.title,
    problem: row.problem,
    solution: row.solution,
    capabilities: row.capabilities || [],
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapOpenSourceRepo(row: any) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    language: row.language,
    category: row.category,
    githubUrl: row.github_url,
    stars: row.stars,
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapResearchIdea(row: any) {
  return {
    id: row.id,
    title: row.title,
    domain: row.domain,
    description: row.description,
    problemStatement: row.problem_statement,
    proposedApproach: row.proposed_approach,
    status: row.status,
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAchievement(row: any) {
  return {
    id: row.id,
    title: row.title,
    organisation: row.organisation,
    category: row.category,
    dateLabel: row.date_label,
    description: row.description,
    imageUrl: row.image_url,
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapArticle(row: any) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    excerpt: row.excerpt,
    content: row.content,
    coverImageUrl: row.cover_image_url,
    readTime: row.read_time,
    published: row.published,
    publicationStatus: row.publication_status,
    needsReview: row.needs_review,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapEnquiry(row: any) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    enquiryType: row.enquiry_type,
    message: row.message,
    isRead: row.is_read,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function mapSiteSettings(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    brandName: row.brand_name,
    tagline: row.tagline,
    positioning: row.positioning,
    heroQuote: row.hero_quote,
    heroSupportingText: row.hero_supporting_text,
    heroImageUrl: row.hero_image_url,
    founderName: row.founder_name,
    founderRole: row.founder_role,
    founderHeadline: row.founder_headline,
    founderBio: row.founder_bio,
    founderLocation: row.founder_location,
    founderEmail: row.founder_email,
    founderAvatarUrl: row.founder_avatar_url,
    githubUrl: row.github_url,
    linkedinUrl: row.linkedin_url,
    portfolioUrl: row.portfolio_url,
    hashnodeUrl: row.hashnode_url,
    twitterUrl: row.twitter_url,
    founderExperience: row.founder_experience || [],
    founderSkills: row.founder_skills || [],
    techStackGroups: row.tech_stack_groups || [],
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    updatedAt: row.updated_at,
  };
}

export function mapActivityLog(row: any) {
  return {
    id: row.id,
    actorEmail: row.actor_email,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    details: row.details,
    createdAt: row.created_at,
  };
}

export async function ensureSystemInitialized() {
  // No-op: existing Supabase project already contains tables and records.
  return;
}

export async function getFullPlatformSnapshot(includeUnpublished = false) {
  const supabase = getSupabaseAdmin();

  const [
    settingsRes,
    projectsRes,
    imagesRes,
    labsRes,
    experimentsRes,
    solutionsRes,
    reposRes,
    researchRes,
    achievementsRes,
    articlesRes,
  ] = await Promise.all([
    supabase.from('site_settings').select('*').limit(1),
    supabase.from('projects').select('*').order('created_at', { ascending: false }),
    supabase.from('project_images').select('*').order('display_order', { ascending: true }),
    supabase.from('lab_divisions').select('*').order('display_order', { ascending: true }),
    supabase.from('experiments').select('*').order('created_at', { ascending: false }),
    supabase.from('solutions').select('*').order('display_order', { ascending: true }),
    supabase.from('open_source_repositories').select('*').order('created_at', { ascending: false }),
    supabase.from('research_ideas').select('*').order('created_at', { ascending: false }),
    supabase.from('achievements').select('*').order('created_at', { ascending: false }),
    supabase.from('articles').select('*').order('published_at', { ascending: false }),
  ]);

  assertNoSupabaseError(settingsRes.error, 'site_settings query failed');
  assertNoSupabaseError(projectsRes.error, 'projects query failed');
  assertNoSupabaseError(imagesRes.error, 'project_images query failed');
  assertNoSupabaseError(labsRes.error, 'lab_divisions query failed');
  assertNoSupabaseError(experimentsRes.error, 'experiments query failed');
  assertNoSupabaseError(solutionsRes.error, 'solutions query failed');
  assertNoSupabaseError(reposRes.error, 'open_source_repositories query failed');
  assertNoSupabaseError(researchRes.error, 'research_ideas query failed');
  assertNoSupabaseError(achievementsRes.error, 'achievements query failed');
  assertNoSupabaseError(articlesRes.error, 'articles query failed');

  const allProjects = (projectsRes.data || []).map(mapProject);
  const allProjectImages = (imagesRes.data || []).map(mapProjectImage);
  const allLabs = (labsRes.data || []).map(mapLabDivision);
  const allExperiments = (experimentsRes.data || []).map(mapExperiment);
  const allSolutions = (solutionsRes.data || []).map(mapSolution);
  const allRepos = (reposRes.data || []).map(mapOpenSourceRepo);
  const allResearch = (researchRes.data || []).map(mapResearchIdea);
  const allAchievements = (achievementsRes.data || []).map(mapAchievement);
  const allArticles = (articlesRes.data || []).map(mapArticle);

  return {
    settings: mapSiteSettings((settingsRes.data || [])[0] || null),
    projects: filterPublishedItems(allProjects, includeUnpublished),
    projectImages: allProjectImages,
    labDivisions: filterPublishedItems(allLabs, includeUnpublished),
    experiments: filterPublishedItems(allExperiments, includeUnpublished),
    solutions: filterPublishedItems(allSolutions, includeUnpublished),
    openSourceRepositories: filterPublishedItems(allRepos, includeUnpublished),
    researchIdeas: filterPublishedItems(allResearch, includeUnpublished),
    achievements: filterPublishedItems(allAchievements, includeUnpublished),
    articles: filterPublishedItems(allArticles, includeUnpublished),
  };
}

export async function queryPublishedProjects(options: {
  search?: string;
  category?: string;
  status?: string;
  sort?: 'recent' | 'featured' | 'alphabetical' | 'order';
  page?: number;
  limit?: number;
}) {
  const snapshot = await getFullPlatformSnapshot(false);
  let filtered = snapshot.projects;

  if (options.category && options.category !== 'All Projects') {
    filtered = filtered.filter((p) => p.category === options.category);
  }
  if (options.status && options.status !== 'All Statuses') {
    filtered = filtered.filter((p) => p.status === options.status);
  }
  if (options.search && options.search.trim().length > 0) {
    const q = options.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        (p.technologies || []).some((t: string) => t.toLowerCase().includes(q))
    );
  }

  if (options.sort === 'alphabetical') {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  } else if (options.sort === 'featured') {
    filtered = [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
  } else if (options.sort === 'recent') {
    filtered = [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const page = Math.max(1, options.page || 1);
  const limit = Math.max(1, Math.min(50, options.limit || 12));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const items = filtered.slice((page - 1) * limit, page * limit);

  return { items, total, page, limit, totalPages };
}

export async function getPublishedProjectBySlug(slug: string) {
  const supabase = getSupabaseAdmin();
  const { data: rows, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .limit(1);

  assertNoSupabaseError(error, 'getPublishedProjectBySlug failed');
  const raw = (rows || [])[0];
  if (!raw) return null;
  const project = mapProject(raw);
  if (!isPubliclyPublished(project)) return null;

  const { data: imageRows, error: imgError } = await supabase
    .from('project_images')
    .select('*')
    .eq('project_id', project.id)
    .order('display_order', { ascending: true });

  assertNoSupabaseError(imgError, 'project_images lookup failed');
  return { project, images: (imageRows || []).map(mapProjectImage) };
}

export async function getPublishedArticleBySlug(slug: string) {
  const supabase = getSupabaseAdmin();
  const { data: rows, error } = await supabase
    .from('articles')
    .select('*')
    .eq('slug', slug)
    .limit(1);

  assertNoSupabaseError(error, 'getPublishedArticleBySlug failed');
  const raw = (rows || [])[0];
  if (!raw) return null;
  const article = mapArticle(raw);
  if (!isPubliclyPublished(article)) return null;
  return article;
}

export async function getAdminDashboardData() {
  const supabase = getSupabaseAdmin();
  const snapshot = await getFullPlatformSnapshot(true);

  const [enquiryRes, profileRes, logRes] = await Promise.all([
    supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(30),
  ]);

  assertNoSupabaseError(enquiryRes.error, 'enquiries query failed');
  assertNoSupabaseError(profileRes.error, 'profiles query failed');
  assertNoSupabaseError(logRes.error, 'activity_logs query failed');

  const enquiryRows = (enquiryRes.data || []).map(mapEnquiry);
  const profileRows = (profileRes.data || []).map(mapProfile);
  const logRows = (logRes.data || []).map(mapActivityLog);

  const needsReviewCount =
    snapshot.projects.filter((p) => p.needsReview).length +
    snapshot.labDivisions.filter((l) => l.needsReview).length +
    snapshot.experiments.filter((e) => e.needsReview).length +
    snapshot.solutions.filter((s) => s.needsReview).length +
    snapshot.openSourceRepositories.filter((r) => r.needsReview).length +
    snapshot.researchIdeas.filter((r) => r.needsReview).length +
    snapshot.achievements.filter((a) => a.needsReview).length +
    snapshot.articles.filter((a) => a.needsReview).length;

  return {
    ...snapshot,
    enquiries: enquiryRows,
    profiles: profileRows,
    activityLogs: logRows,
    metrics: {
      totalProjects: snapshot.projects.length,
      publishedProjects: snapshot.projects.filter((p) => isPubliclyPublished(p)).length,
      activeExperiments: snapshot.experiments.filter(
        (e) =>
          isPubliclyPublished(e) &&
          ['ACTIVE EXPERIMENT', 'PROTOTYPE', 'VALIDATION'].includes(
            e.status.toUpperCase()
          )
      ).length,
      totalArticles: snapshot.articles.filter((a) => isPubliclyPublished(a)).length,
      totalAchievements: snapshot.achievements.filter((a) => isPubliclyPublished(a)).length,
      newEnquiries: enquiryRows.filter((e) => !e.isRead || e.status === 'NEW').length,
      totalEnquiries: enquiryRows.length,
      needsReviewCount,
    },
  };
}

export async function logAdminActivity(
  actorEmail: string,
  action: string,
  entityType: string,
  entityId?: string,
  details?: string
) {
  try {
    const supabase = getSupabaseAdmin();
    await supabase.from('activity_logs').insert({
      actor_email: actorEmail,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      details: details || null,
    });
  } catch (error) {
    console.warn('Activity log write skipped:', error);
  }
}
