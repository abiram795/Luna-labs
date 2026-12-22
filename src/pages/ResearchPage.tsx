import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { filterResearchIdeas } from '../utils/platformLogic';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

export function ResearchPage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const distinct = Array.from(
      new Set(data.researchIdeas.map((r) => r.category).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['All', ...distinct];
  }, [data.researchIdeas]);

  const statuses = useMemo(() => {
    const distinct = Array.from(
      new Set(data.researchIdeas.map((r) => r.status).filter(Boolean))
    );
    return ['All', ...distinct];
  }, [data.researchIdeas]);

  const filteredIdeas = useMemo(() => {
    return filterResearchIdeas(data.researchIdeas, {
      category: selectedCategory,
      status: selectedStatus,
      searchQuery,
    });
  }, [data.researchIdeas, selectedCategory, selectedStatus, searchQuery]);

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Research & Idea Vault — LUNA DIGITAL LABS"
        description="Explore published research studies, technical experiments, and architecture concepts stored in the LUNA DIGITAL LABS database."
        path="/research"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs text-[#FFFFFF]">
            DIGITAL IDEA &amp; RESEARCH VAULT
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
            Research Studies &amp; Concept Vault
          </h1>
          <p className="text-base text-[#FFFFFF] leading-relaxed">
            Our structured repository of architectural studies, experimental hypotheses, and upcoming product concepts managed directly via PostgreSQL.
          </p>
        </div>

        {/* Search, Category & Status Filters */}
        {data.researchIdeas.length > 0 && (
          <div className="p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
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
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search research vault..."
                  aria-label="Search research ideas"
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF] placeholder-[#FFFFFF] focus:outline-none focus:border-[#FFFFFF]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#262626] flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-[#FFFFFF] mr-2">
                RESEARCH STATUS:
              </span>
              {statuses.map((st) => {
                const active = selectedStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStatus(st)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#039588] text-[#FFFFFF] font-semibold'
                        : 'bg-[#050505] text-[#FFFFFF] hover:text-[#FFFFFF] border border-[#262626]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error ? (
          <ApiErrorBanner message={error} onRetry={refreshPublicData} />
        ) : loading ? (
          <LoadingSkeletonGrid count={4} columnsClass="grid-cols-1 lg:grid-cols-2" />
        ) : data.researchIdeas.length === 0 ? (
          <EmptyStateCard message="No research studies published yet." />
        ) : filteredIdeas.length === 0 ? (
          <EmptyStateCard
            message="No research studies match your current filters."
            actionLabel="Reset Vault Filters"
            onAction={() => {
              setSelectedCategory('All');
              setSelectedStatus('All');
              setSearchQuery('');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredIdeas.map((idea) => (
              <article
                key={idea.id}
                className="p-8 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col justify-between space-y-6 hover:border-[#FFFFFF]/40 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#FFFFFF] font-semibold">
                      STATUS: {idea.status}
                    </span>
                    <span className="text-[#FFFFFF]">{idea.category}</span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#FFFFFF]">
                    {idea.title}
                  </h2>

                  <p className="text-sm text-[#FFFFFF] leading-relaxed">
                    {idea.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-xl bg-[#050505] border border-[#262626] space-y-1.5">
                      <div className="font-mono text-[11px] text-[#FFFFFF]">
                        PROBLEM STATEMENT
                      </div>
                      <p className="text-xs text-[#FFFFFF] leading-relaxed">
                        {idea.problem}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#050505] border border-[#262626] space-y-1.5">
                      <div className="font-mono text-[11px] text-[#FFFFFF]">
                        PROPOSED APPROACH
                      </div>
                      <p className="text-xs text-[#FFFFFF] leading-relaxed">
                        {idea.proposedApproach}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#262626] space-y-3">
                  {idea.futurePossibilities && (
                    <div className="text-xs text-[#FFFFFF]">
                      <span className="font-mono text-[#FFFFFF]">Future Possibilities: </span>
                      <span>{idea.futurePossibilities}</span>
                    </div>
                  )}

                  {idea.technologies.length > 0 && (
                    <div className="font-mono text-xs text-[#FFFFFF]">
                      {idea.technologies.join(' · ')}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
