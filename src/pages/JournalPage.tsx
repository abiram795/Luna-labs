import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { filterArticles, paginateItems } from '../utils/platformLogic';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

const ARTICLES_PER_PAGE = 6;

export function JournalPage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const distinct = Array.from(
      new Set(data.articles.map((a) => a.category).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['All', ...distinct];
  }, [data.articles]);

  const filteredArticles = useMemo(() => {
    return filterArticles(data.articles, {
      category: selectedCategory,
      searchQuery,
    });
  }, [data.articles, selectedCategory, searchQuery]);

  const paginated = useMemo(
    () => paginateItems(filteredArticles, page, ARTICLES_PER_PAGE),
    [filteredArticles, page]
  );

  const featuredArticle = filteredArticles.find((a) => a.featured);

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Technology Journal & Engineering Publication — LUNA DIGITAL LABS"
        description="Read deep-dive engineering articles, AI development insights, and project case studies published at LUNA DIGITAL LABS."
        path="/journal"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs text-[#FFFFFF]">
            LUNA DIGITAL LABS TECHNOLOGY PUBLICATION
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
            Engineering Journal &amp; Case Studies
          </h1>
          <p className="text-base text-[#FFFFFF] leading-relaxed">
            Technical essays, architectural breakdowns, and experiment logs fetched live from PostgreSQL.
          </p>
        </div>

        {/* Dynamic Category Filter & Search Bar */}
        {data.articles.length > 0 && (
          <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter journal articles by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setPage(1);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#FFFFFF] text-[#050505] font-semibold'
                        : 'bg-[#050505] text-[#FFFFFF] hover:text-[#FFFFFF] border border-[#262626]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#FFFFFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search articles..."
                aria-label="Search journal articles"
                className="w-full pl-10 pr-4 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF] placeholder-[#FFFFFF] focus:outline-none focus:border-[#FFFFFF]"
              />
            </div>
          </div>
        )}

        {error ? (
          <ApiErrorBanner message={error} onRetry={refreshPublicData} />
        ) : loading ? (
          <LoadingSkeletonGrid count={3} columnsClass="grid-cols-1 md:grid-cols-3" />
        ) : data.articles.length === 0 ? (
          <EmptyStateCard
            message="No articles available yet."
            description="Published journal essays created in the Admin Dashboard will appear here."
          />
        ) : filteredArticles.length === 0 ? (
          <EmptyStateCard
            message="No journal articles match your current filter."
            actionLabel="Show All Articles"
            onAction={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setPage(1);
            }}
          />
        ) : (
          <div className="space-y-12">
            {/* Featured Lead Article */}
            {featuredArticle && selectedCategory === 'All' && !searchQuery && page === 1 && (
              <article className="rounded-3xl bg-[#050505] border border-[#262626] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6 min-h-[280px] bg-[#050505]">
                  <ResilientImage
                    src={featuredArticle.coverImage}
                    alt={featuredArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#FFFFFF]">
                      <span className="text-[#FFFFFF]">{featuredArticle.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredArticle.readingTimeMinutes} min read</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(featuredArticle.publishedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                      <Link
                        to={`/journal/${featuredArticle.slug}`}
                        className="hover:text-[#FFFFFF] transition-colors"
                      >
                        {featuredArticle.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-[#FFFFFF] leading-relaxed">
                      {featuredArticle.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#262626] flex items-center justify-between">
                    <div className="text-xs text-[#FFFFFF]">
                      By <strong className="text-[#FFFFFF]">{featuredArticle.author}</strong>
                    </div>
                    <Link
                      to={`/journal/${featuredArticle.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFFFF] hover:underline"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Article Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginated.items.map((article) => (
                <article
                  key={article.id}
                  className="rounded-2xl bg-[#050505] border border-[#262626] overflow-hidden flex flex-col justify-between hover:border-[#FFFFFF]/40 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/9] w-full bg-[#050505] border-b border-[#262626]">
                      <ResilientImage
                        src={article.coverImage}
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#FFFFFF]">
                        <span className="text-[#FFFFFF]">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readingTimeMinutes} min read</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {new Date(article.publishedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                        <Link
                          to={`/journal/${article.slug}`}
                          className="hover:text-[#FFFFFF] transition-colors"
                        >
                          {article.title}
                        </Link>
                      </h3>

                      <p className="text-sm text-[#FFFFFF] leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#262626] flex items-center justify-between text-xs">
                    <span className="text-[#FFFFFF]">{article.author}</span>
                    <Link
                      to={`/journal/${article.slug}`}
                      className="font-semibold text-[#FFFFFF] hover:underline"
                    >
                      Read Article &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {paginated.totalPages > 1 && (
              <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-4">
                <div className="font-mono text-xs text-[#FFFFFF]">
                  Page {paginated.page} of {paginated.totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={paginated.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#050505] border border-[#262626] text-xs font-mono text-[#FFFFFF] disabled:opacity-40 hover:border-[#FFFFFF]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={paginated.page >= paginated.totalPages}
                    onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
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
