import React, { useState, useMemo } from 'react';
import { ArrowUpRight, GraduationCap } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

export function AchievementsPage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const settings = data.settings;

  const categories = useMemo(() => {
    const distinct = Array.from(
      new Set(data.achievements.map((a) => a.category).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['All', ...distinct];
  }, [data.achievements]);

  const filteredAchievements =
    selectedCategory === 'All'
      ? data.achievements
      : data.achievements.filter(
          (a) => a.category.toLowerCase() === selectedCategory.toLowerCase()
        );

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Achievements & Academic Profile — LUNA DIGITAL LABS"
        description="Verified academic and professional milestones stored in PostgreSQL for Abiram Sureshbabu and LUNA DIGITAL LABS."
        path="/achievements"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs text-[#FFFFFF]">
            VERIFIED ACADEMIC &amp; PROFESSIONAL MILESTONES
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
            Achievements, Education &amp; Certifications
          </h1>
          <p className="text-base text-[#FFFFFF] leading-relaxed">
            Verified credentials, internships, certifications, and milestones published from PostgreSQL.
          </p>
        </div>

        {/* Database-driven Academic Record (rendered strictly from settings) */}
        {settings?.academicDegree && settings?.academicInstitution && (
          <div className="p-7 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#FFFFFF]">
                VERIFIED ACADEMIC RECORD ({settings.academicPeriod || 'CURRENT'})
              </span>
              <GraduationCap className="w-5 h-5 text-[#FFFFFF]" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
              {settings.academicDegree}
            </h2>
            <p className="text-sm text-[#FFFFFF]">
              {settings.academicInstitution}
              {settings.academicScore ? (
                <>
                  {' '}
                  · Score:{' '}
                  <strong className="text-[#FFFFFF] font-mono">{settings.academicScore}</strong>
                </>
              ) : null}
            </p>
          </div>
        )}

        {/* Dynamic Category Filter Tabs */}
        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter achievements by category"
            className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-[#050505] border border-[#262626]"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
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
        )}

        {error ? (
          <ApiErrorBanner message={error} onRetry={refreshPublicData} />
        ) : loading ? (
          <LoadingSkeletonGrid count={4} columnsClass="grid-cols-1 md:grid-cols-2" />
        ) : data.achievements.length === 0 ? (
          <EmptyStateCard message="No achievements published yet." />
        ) : filteredAchievements.length === 0 ? (
          <EmptyStateCard
            message={`No records listed under "${selectedCategory}".`}
            actionLabel="Show All Achievements"
            onAction={() => setSelectedCategory('All')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredAchievements.map((ach) => (
              <article
                key={ach.id}
                className="rounded-2xl bg-[#050505] border border-[#262626] overflow-hidden flex flex-col justify-between hover:border-[#FFFFFF]/40 transition-colors"
              >
                <div>
                  {ach.certificateImageUrl && (
                    <div className="aspect-[16/9] w-full bg-[#050505] border-b border-[#262626]">
                      <ResilientImage
                        src={ach.certificateImageUrl}
                        alt={ach.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-7 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#FFFFFF]">
                      <span className="text-[#FFFFFF]">{ach.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ach.dateLabel}</span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
                      {ach.title}
                    </h2>

                    <div className="text-xs font-medium text-[#FFFFFF]">
                      Organisation: {ach.organisation}
                    </div>

                    <p className="text-sm text-[#FFFFFF] leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                {ach.verificationUrl && (
                  <div className="px-7 pb-6 pt-3 border-t border-[#262626]">
                    <a
                      href={ach.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFFFF] hover:underline"
                    >
                      <span>Verify Credential</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
