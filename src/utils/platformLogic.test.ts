import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortProjects,
  filterResearchIdeas,
  validateEnquiryInput,
  validateStorageUpload,
  generateSlug,
  paginateItems,
  isPubliclyPublished,
  normalizePublicationStatus,
  ProjectItem,
} from './platformLogic';
import { getOpenApiSpec } from '../openapi';

const sampleProjects: ProjectItem[] = [
  {
    id: '1',
    slug: 'agriconnect',
    name: 'AgriConnect',
    shortDescription: 'Agricultural technology record.',
    category: 'AI',
    technologies: ['Python', 'React', 'PostgreSQL'],
    status: 'Active Development',
    featured: true,
    published: true,
    publicationStatus: 'PUBLISHED',
    displayOrder: 1,
    updatedAt: '2026-11-10T00:00:00Z',
  },
  {
    id: '2',
    slug: 'medimatch',
    name: 'MediMatch',
    shortDescription: 'Healthcare system project.',
    category: 'Full Stack',
    technologies: ['TypeScript', 'PostgreSQL'],
    status: 'Prototype',
    featured: false,
    published: true,
    publicationStatus: 'PUBLISHED',
    displayOrder: 2,
    updatedAt: '2026-12-01T00:00:00Z',
  },
  {
    id: '3',
    slug: 'aura-ai',
    name: 'AURA AI',
    shortDescription: 'Intelligent AI system.',
    category: 'AI',
    technologies: ['LLMs', 'TypeScript'],
    status: 'Active Development',
    featured: true,
    published: false,
    publicationStatus: 'DRAFT',
    displayOrder: 3,
    updatedAt: '2026-10-15T00:00:00Z',
  },
];

test('filterAndSortProjects filters by category, status, publicationStatus and sorts alphabetically', () => {
  const result = filterAndSortProjects(sampleProjects, {
    category: 'AI',
    status: 'Active Development',
    searchQuery: '',
    sortBy: 'alphabetical',
    onlyPublished: true,
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].name, 'AgriConnect');
});

test('filterAndSortProjects sorts by recently updated', () => {
  const result = filterAndSortProjects(sampleProjects, {
    category: 'All Projects',
    searchQuery: '',
    sortBy: 'recent',
  });
  assert.equal(result[0].slug, 'medimatch');
});

test('paginateItems slices cleanly and clamps out-of-range page numbers', () => {
  const page1 = paginateItems([1, 2, 3, 4, 5], 1, 2);
  assert.deepEqual(page1.items, [1, 2]);
  assert.equal(page1.totalPages, 3);

  const clamped = paginateItems([1, 2, 3, 4, 5], 99, 2);
  assert.deepEqual(clamped.items, [5]);
  assert.equal(clamped.page, 3);
});

test('isPubliclyPublished hides DRAFT and ARCHIVED records', () => {
  assert.equal(isPubliclyPublished({ publicationStatus: 'PUBLISHED', published: true }), true);
  assert.equal(isPubliclyPublished({ publicationStatus: 'DRAFT', published: true }), false);
  assert.equal(isPubliclyPublished({ publicationStatus: 'ARCHIVED', published: false }), false);
  assert.equal(normalizePublicationStatus('archived', true), 'ARCHIVED');
});

test('filterResearchIdeas filters by status and search term', () => {
  const ideas = [
    {
      id: 'r1',
      title: 'Autonomous Agentic Code Review Pipeline',
      category: 'Technical Experiments',
      description: 'Deterministic AST-backed multi-agent validation.',
      problem: 'High latency in human code review.',
      proposedApproach: 'Combine static AST graphs with LLM reasoning.',
      technologies: ['TypeScript', 'AST'],
      status: 'EXPERIMENT',
      futurePossibilities: 'CI/CD native integration',
    },
    {
      id: 'r2',
      title: 'Edge Telemetry Compression Protocol',
      category: 'Architecture Studies',
      description: 'Low-bandwidth agricultural sensor streaming.',
      problem: 'Intermittent connectivity in rural farms.',
      proposedApproach: 'Delta-encoded binary packets.',
      technologies: ['Rust', 'MQTT'],
      status: 'RESEARCH',
      futurePossibilities: 'Open standard specification',
    },
  ];

  const filtered = filterResearchIdeas(ideas, {
    category: 'All',
    status: 'EXPERIMENT',
    searchQuery: 'agentic',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'r1');
});

test('validateEnquiryInput enforces email and message length', () => {
  const invalidEmail = validateEnquiryInput({
    name: 'Abiram',
    email: 'invalid-email',
    subject: 'Collaboration',
    enquiryType: 'Product Collaboration',
    message: 'Looking forward to discussing an AI product architecture.',
  });
  assert.equal(invalidEmail.valid, false);

  const valid = validateEnquiryInput({
    name: 'Abiram Sureshbabu',
    email: 'abiram@example.com',
    subject: 'Research Collaboration',
    enquiryType: 'Research Partnership',
    message: 'Interested in collaborating on applied AI systems and full-stack tooling.',
  });
  assert.equal(valid.valid, true);
});

test('validateStorageUpload checks allowed buckets and MIME types', () => {
  const badBucket = validateStorageUpload({
    bucket: 'random-bucket',
    mimeType: 'image/png',
    sizeBytes: 10240,
  });
  assert.equal(badBucket.valid, false);

  const validUpload = validateStorageUpload({
    bucket: 'project-assets',
    mimeType: 'image/webp',
    sizeBytes: 250000,
  });
  assert.equal(validUpload.valid, true);
});

test('generateSlug normalizes strings into URL-safe slugs', () => {
  assert.equal(generateSlug('HoneyChain 360 — Supply Ledger!'), 'honeychain-360-supply-ledger');
});

test('getOpenApiSpec returns valid OpenAPI 3.0.3 schema with Supabase bearer auth and all routes', () => {
  const spec = getOpenApiSpec('http://localhost:3000') as any;
  assert.equal(spec.openapi, '3.0.3');
  assert.ok(spec.paths['/api/public/bootstrap']);
  assert.ok(spec.paths['/api/public/projects']);
  assert.ok(spec.paths['/api/public/projects/{slug}']);
  assert.ok(spec.paths['/api/auth/login']);
  assert.ok(spec.paths['/api/admin/projects']);
  assert.ok(spec.paths['/api/admin/storage/upload']);
  assert.ok(spec.paths['/api/admin/storage/delete']);
  assert.ok(spec.components.securitySchemes.SupabaseBearerAuth);
});
