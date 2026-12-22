import {
  ArticleRecord,
  PaginatedProjectsResponse,
  PlatformBootstrapData,
  ProjectImageRecord,
  ProjectRecord,
} from '../types/platform';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!text) {
    throw new Error(`Empty response from server (${res.status}).`);
  }
  if (!contentType.includes('application/json') && text.trimStart().startsWith('<')) {
    throw new Error(
      `Server returned HTML instead of JSON (${res.status}). Ensure the Express API backend is running.`
    );
  }
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON response from server (${res.status}).`);
  }

  if (!res.ok) {
    const errMsg =
      typeof payload === 'object' && payload !== null && 'error' in payload
        ? String((payload as { error?: unknown }).error || 'API request failed')
        : `API request failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  return payload as T;
}

export async function fetchPlatformBootstrap(): Promise<PlatformBootstrapData> {
  const res = await fetch('/api/public/bootstrap');
  const data = await parseJsonResponse<PlatformBootstrapData>(res);
  if (!data || !Array.isArray(data.projects)) {
    throw new Error('Malformed platform bootstrap payload.');
  }
  return data;
}

export interface ProjectQueryParams {
  search?: string;
  category?: string;
  status?: string;
  sort?: 'recent' | 'featured' | 'alphabetical' | 'order';
  page?: number;
  limit?: number;
}

export async function fetchPaginatedProjects(
  params: ProjectQueryParams = {}
): Promise<PaginatedProjectsResponse> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category && params.category !== 'All Projects') {
    qs.set('category', params.category);
  }
  if (params.status && params.status !== 'All Statuses') {
    qs.set('status', params.status);
  }
  if (params.sort) qs.set('sort', params.sort);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const res = await fetch(`/api/public/projects?${qs.toString()}`);
  return parseJsonResponse<PaginatedProjectsResponse>(res);
}

export async function fetchProjectBySlug(slug: string): Promise<{
  project: ProjectRecord;
  images: ProjectImageRecord[];
}> {
  const res = await fetch(`/api/public/projects/${encodeURIComponent(slug)}`);
  return parseJsonResponse<{ project: ProjectRecord; images: ProjectImageRecord[] }>(res);
}

export async function fetchArticleBySlug(slug: string): Promise<{
  article: ArticleRecord;
  related: ArticleRecord[];
}> {
  const res = await fetch(`/api/public/articles/${encodeURIComponent(slug)}`);
  return parseJsonResponse<{ article: ArticleRecord; related: ArticleRecord[] }>(res);
}

export async function submitContactEnquiry(payload: {
  name: string;
  email: string;
  subject: string;
  enquiryType: string;
  message: string;
}) {
  const res = await fetch('/api/public/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ ok: boolean; enquiry: unknown }>(res);
}
