import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

const PAGE_LIMIT = 6;

export function ProductsPage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('All Projects');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState<'featured' | 'recent' | 'alphabetical' | 'order'>(
    'featured'
  );
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => ['All Projects', ...Array.from(new Set(data.projects.map((p) => p.category)))],
    [data.projects]
  );
  const statuses = useMemo(
    () => ['All Statuses', ...Array.from(new Set(data.projects.map((p) => p.status)))],
    [data.projects]
  );

  const filteredProjects = useMemo(() => {
    let list = [...data.projects];
    if (selectedCategory !== 'All Projects') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedStatus !== 'All Statuses') {
      list = list.filter((p) => p.status === selectedStatus);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          (p.technologies || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sortBy === 'alphabetical') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'featured') {
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (sortBy === 'recent') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [data.projects, selectedCategory, selectedStatus, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_LIMIT));
  const items = filteredProjects.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT);
  const totalPublished = data.projects.length;
  const response = { page, total: filteredProjects.length, totalPages };
  const loadProjects = refreshPublicData;

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Products & Engineering Catalogue — LUNA DIGITAL LABS"
        description="Explore published software products, AI platforms, and full-stack engineering systems built at LUNA DIGITAL LABS."
        path="/products"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs text-[#FFFFFF]">
            PRODUCT CATALOGUE &amp; ENGINEERING SYSTEMS
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
            Software Products &amp; Applied Systems
          </h1>
          <p className="text-base text-[#FFFFFF] leading-relaxed">
            Every product displayed here is fetched dynamically from PostgreSQL. Only records marked as PUBLISHED are visible on the public catalogue.
          </p>
        </div>

        {/* Filter, Search & Sort Controls */}
        <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Dynamic Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedCategory(category);
                      setPage(1);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FFFFFF] text-[#050505] font-semibold'
                        : 'bg-[#050505] text-[#FFFFFF] hover:text-[#FFFFFF] border border-[#262626]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search, Status Filter & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[#FFFFFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects or stack..."
                  aria-label="Search projects by name or description"
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF] placeholder-[#FFFFFF] focus:outline-none focus:border-[#FFFFFF]"
                />
              </div>

              <select
                aria-label="Filter by development status"
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF] focus:outline-none focus:border-[#FFFFFF]"
              >
                {statuses.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All Statuses' ? 'Status: All' : st}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <label htmlFor="project-sort" className="sr-only">
                  Sort projects
                </label>
                <select
                  id="project-sort"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(
                      e.target.value as 'featured' | 'recent' | 'alphabetical' | 'order'
                    );
                    setPage(1);
                  }}
                  className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF] focus:outline-none focus:border-[#FFFFFF]"
                >
                  <option value="featured">Sort: Featured First</option>
                  <option value="order">Sort: Display Order</option>
                  <option value="recent">Sort: Recently Updated</option>
                  <option value="alphabetical">Sort: Alphabetical (A–Z)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Error, Loading, Empty, or Cards Grid */}
        {error ? (
          <ApiErrorBanner message={error} onRetry={loadProjects} />
        ) : loading ? (
          <LoadingSkeletonGrid count={6} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" />
        ) : totalPublished === 0 ? (
          <EmptyStateCard
            message="No projects published yet."
            description="Create and publish a project in the Admin Dashboard to display it in the public catalogue."
          />
        ) : items.length === 0 ? (
          <EmptyStateCard
            message="No projects match your current filter criteria."
            actionLabel="Reset Filters"
            onAction={() => {
              setSelectedCategory('All Projects');
              setSelectedStatus('All Statuses');
              setSearchQuery('');
              setPage(1);
            }}
          />
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {items.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl bg-[#050505] border border-[#262626] overflow-hidden flex flex-col justify-between hover:border-[#FFFFFF]/50 transition-colors"
                >
                  <div>
                    <div className="aspect-[4/3] w-full bg-[#050505] border-b border-[#262626] overflow-hidden">
                      <ResilientImage
                        src={project.thumbnailUrl || project.coverImage}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#FFFFFF]">
                        <span className="text-[#FFFFFF]">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.status}</span>
                        {project.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#FFFFFF]">Featured</span>
                          </>
                        )}
                      </div>

                      <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
                        {project.name}
                      </h2>

                      <p className="text-sm text-[#FFFFFF] leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-[#262626] space-y-4">
                    {project.technologies.length > 0 && (
                      <div className="text-xs font-mono text-[#FFFFFF]">
                        {project.technologies.join(' · ')}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/products/${project.slug}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors whitespace-nowrap"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <div className="flex items-center gap-3">
                        {project.liveDemoUrl && (
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#FFFFFF] hover:underline whitespace-nowrap"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF] whitespace-nowrap"
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Database Pagination Controls */}
            {response && response.totalPages > 1 && (
              <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-4">
                <div className="font-mono text-xs text-[#FFFFFF]">
                  Showing page {response.page} of {response.totalPages} ({response.total}{' '}
                  matching projects)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={response.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#050505] border border-[#262626] text-xs font-mono text-[#FFFFFF] disabled:opacity-40 hover:border-[#FFFFFF]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={response.page >= response.totalPages}
                    onClick={() => setPage((p) => Math.min(response.totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#050505] border border-[#262626] text-xs font-mono text-[#FFFFFF] disabled:opacity-40 hover:border-[#FFFFFF]"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
