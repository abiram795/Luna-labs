import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

export function SolutionsPage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries');

  const industries = useMemo(() => {
    const distinct = Array.from(
      new Set(data.solutions.map((s) => s.industry).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['All Industries', ...distinct];
  }, [data.solutions]);

  const filteredSolutions =
    selectedIndustry === 'All Industries'
      ? data.solutions
      : data.solutions.filter(
          (s) => s.industry.toLowerCase() === selectedIndustry.toLowerCase()
        );

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Industry Technology Solutions — LUNA DIGITAL LABS"
        description="Real-world technology solutions engineered by LUNA DIGITAL LABS across multiple industry domains."
        path="/solutions"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs text-[#FFFFFF]">
            APPLIED DOMAIN ENGINEERING
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
            Real-World Industry Solutions
          </h1>
          <p className="text-base text-[#FFFFFF] leading-relaxed">
            Domain architectures and engineering blueprints published from our PostgreSQL knowledge base.
          </p>
        </div>

        {/* Dynamic Industry Filter Bar */}
        {industries.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter solutions by industry"
            className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-[#050505] border border-[#262626]"
          >
            {industries.map((ind) => {
              const active = selectedIndustry === ind;
              return (
                <button
                  key={ind}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedIndustry(ind)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#FFFFFF] text-[#050505] font-semibold'
                      : 'bg-[#050505] text-[#FFFFFF] hover:text-[#FFFFFF] border border-[#262626]'
                  }`}
                >
                  {ind}
                </button>
              );
            })}
          </div>
        )}

        {error ? (
          <ApiErrorBanner message={error} onRetry={refreshPublicData} />
        ) : loading ? (
          <LoadingSkeletonGrid count={4} columnsClass="grid-cols-1 lg:grid-cols-2" />
        ) : data.solutions.length === 0 ? (
          <EmptyStateCard message="No industry solutions published yet." />
        ) : filteredSolutions.length === 0 ? (
          <EmptyStateCard
            message={`No solutions listed under "${selectedIndustry}".`}
            actionLabel="Show All Industries"
            onAction={() => setSelectedIndustry('All Industries')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredSolutions.map((sol, index) => (
              <article
                key={sol.id}
                className="p-8 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col justify-between space-y-6 hover:border-[#FFFFFF]/40 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#FFFFFF]">
                      0{index + 1}. {sol.industry.toUpperCase()}
                    </span>
                    <span className="text-[#FFFFFF]">DOMAIN BLUEPRINT</span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#FFFFFF]">
                    {sol.title}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-xl bg-[#050505] border border-[#262626] space-y-1.5">
                      <div className="font-mono text-[11px] text-[#FFFFFF]">
                        INDUSTRY PROBLEM
                      </div>
                      <p className="text-xs text-[#FFFFFF] leading-relaxed">
                        {sol.problem}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#050505] border border-[#262626] space-y-1.5">
                      <div className="font-mono text-[11px] text-[#FFFFFF]">
                        ENGINEERED SOLUTION
                      </div>
                      <p className="text-xs text-[#FFFFFF] leading-relaxed">
                        {sol.solution}
                      </p>
                    </div>
                  </div>

                  {sol.benefits.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <div className="font-mono text-xs text-[#FFFFFF]">
                        OPERATIONAL BENEFITS
                      </div>
                      <ul className="space-y-2">
                        {sol.benefits.map((b, i) => (
                          <li
                            key={i}
                            className="text-xs sm:text-sm text-[#FFFFFF] flex items-start gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#FFFFFF] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-5 border-t border-[#262626] space-y-4">
                  {sol.technologies.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-[#FFFFFF]">
                        Stack:{' '}
                        <strong className="text-[#FFFFFF]">{sol.technologies.join(' · ')}</strong>
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    {sol.relatedProjects.length > 0 ? (
                      <div className="text-xs text-[#FFFFFF]">
                        <span>Related Projects: </span>
                        <span className="text-[#FFFFFF] font-medium">
                          {sol.relatedProjects.join(', ')}
                        </span>
                      </div>
                    ) : (
                      <div />
                    )}

                    <Link
                      to={`/about?subject=${encodeURIComponent(
                        `${sol.industry} Solution Enquiry: ${sol.title}`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors whitespace-nowrap"
                    >
                      <span>Enquire About Solution</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
