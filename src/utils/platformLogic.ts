export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: string;
  technologies: string[];
  status: string;
  featured: boolean;
  published: boolean;
  publicationStatus?: string;
  displayOrder?: number;
  coverImage?: string | null;
  thumbnailUrl?: string | null;
  liveDemoUrl?: string | null;
  githubUrl?: string | null;
  updatedAt: string | Date;
}

export interface ResearchIdeaItem {
  id: string;
  title: string;
  category: string;
  description: string;
  problem: string;
  proposedApproach: string;
  technologies: string[];
  status: 'IDEA' | 'RESEARCH' | 'PROTOTYPE' | 'EXPERIMENT' | 'COMPLETED' | string;
  futurePossibilities: string;
  documentationNotes?: string | null;
  publicationStatus?: string;
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  authorRole: string;
  coverImage?: string | null;
  readingTimeMinutes: number;
  featured: boolean;
  published: boolean;
  publicationStatus?: string;
  publishedAt: string | Date;
}

export function isPubliclyPublished(record: {
  publicationStatus?: string | null;
  published?: boolean | null;
}): boolean {
  if (record.publicationStatus) {
    if (record.publicationStatus !== 'PUBLISHED') return false;
  }
  if (record.published === false) return false;
  return true;
}

export function normalizePublicationStatus(
  value: unknown,
  fallbackPublished = true
): 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' {
  const upper = String(value || '').toUpperCase().trim();
  if (upper === 'DRAFT' || upper === 'PUBLISHED' || upper === 'ARCHIVED') {
    return upper;
  }
  return fallbackPublished ? 'PUBLISHED' : 'DRAFT';
}

export function filterAndSortProjects(
  items: ProjectItem[],
  options: {
    category: string;
    status?: string;
    searchQuery: string;
    sortBy: 'recent' | 'featured' | 'alphabetical' | 'order';
    onlyPublished?: boolean;
  }
): ProjectItem[] {
  const { category, status = 'All Statuses', searchQuery, sortBy, onlyPublished = false } = options;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (onlyPublished && !isPubliclyPublished(item)) {
      return false;
    }

    const matchesCategory =
      category === 'All Projects' ||
      category === 'All' ||
      item.category.toLowerCase() === category.toLowerCase();

    const matchesStatus =
      !status ||
      status === 'All Statuses' ||
      status === 'All' ||
      item.status.toLowerCase() === status.toLowerCase();

    const matchesSearch =
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.shortDescription.toLowerCase().includes(normalizedQuery) ||
      item.technologies.some((t) => t.toLowerCase().includes(normalizedQuery));

    return matchesCategory && matchesStatus && matchesSearch;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'order') {
      const orderA = a.displayOrder ?? 0;
      const orderB = b.displayOrder ?? 0;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'featured') {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      const orderA = a.displayOrder ?? 0;
      const orderB = b.displayOrder ?? 0;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'alphabetical') {
      return a.name.localeCompare(b.name);
    }
    const timeA = new Date(a.updatedAt).getTime() || 0;
    const timeB = new Date(b.updatedAt).getTime() || 0;
    return timeB - timeA;
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  limit: number
): { items: T[]; page: number; limit: number; total: number; totalPages: number } {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(limit) || 9));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page) || 1));
  const start = (safePage - 1) * safeLimit;
  return {
    items: items.slice(start, start + safeLimit),
    page: safePage,
    limit: safeLimit,
    total,
    totalPages,
  };
}

export function filterResearchIdeas(
  ideas: ResearchIdeaItem[],
  options: { category: string; status: string; searchQuery: string }
): ResearchIdeaItem[] {
  const { category, status, searchQuery } = options;
  const query = searchQuery.trim().toLowerCase();

  return ideas.filter((idea) => {
    const matchesCategory =
      category === 'All' || idea.category.toLowerCase() === category.toLowerCase();
    const matchesStatus =
      status === 'All' || idea.status.toUpperCase() === status.toUpperCase();
    const matchesSearch =
      !query ||
      idea.title.toLowerCase().includes(query) ||
      idea.description.toLowerCase().includes(query) ||
      idea.problem.toLowerCase().includes(query);

    return matchesCategory && matchesStatus && matchesSearch;
  });
}

export function filterArticles(
  articles: ArticleItem[],
  options: { category: string; searchQuery: string }
): ArticleItem[] {
  const { category, searchQuery } = options;
  const query = searchQuery.trim().toLowerCase();

  return articles.filter((article) => {
    const matchesCategory =
      category === 'All' || article.category.toLowerCase() === category.toLowerCase();
    const matchesSearch =
      !query ||
      article.title.toLowerCase().includes(query) ||
      article.excerpt.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
}

export function validateEnquiryInput(input: {
  name: string;
  email: string;
  subject: string;
  enquiryType: string;
  message: string;
}): { valid: boolean; error?: string } {
  if (!input.name || input.name.trim().length < 2) {
    return { valid: false, error: 'Please provide your full name (at least 2 characters).' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email || !emailRegex.test(input.email.trim())) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (!input.subject || input.subject.trim().length < 3) {
    return { valid: false, error: 'Please enter a clear subject line.' };
  }
  if (!input.enquiryType || input.enquiryType.trim().length < 2) {
    return { valid: false, error: 'Please select an enquiry category.' };
  }
  if (!input.message || input.message.trim().length < 10) {
    return { valid: false, error: 'Please enter a detailed message (at least 10 characters).' };
  }
  return { valid: true };
}

export function validateStorageUpload(input: {
  bucket: string;
  mimeType: string;
  sizeBytes: number;
}): { valid: boolean; error?: string } {
  const allowedBuckets = [
    'project-assets',
    'article-assets',
    'achievement-assets',
    'founder-assets',
  ];
  if (!allowedBuckets.includes(input.bucket)) {
    return { valid: false, error: `Invalid storage bucket: ${input.bucket}` };
  }
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
  ];
  if (!allowedMimes.includes(input.mimeType)) {
    return { valid: false, error: `Unsupported file type: ${input.mimeType}` };
  }
  const maxBytes = 5 * 1024 * 1024; // 5MB
  if (input.sizeBytes <= 0 || input.sizeBytes > maxBytes) {
    return { valid: false, error: 'File size must be between 1B and 5MB.' };
  }
  return { valid: true };
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
