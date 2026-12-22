import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Globe,
  Workflow,
  Smartphone,
  FlaskConical,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

export function LabsPage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [activeDivisionSlug, setActiveDivisionSlug] = useState<string>('ALL');

  const getIconForCode = (code: string) => {
    switch (code) {
      case '01':
        return Cpu;
      case '02':
        return Globe;
      case '03':
        return Workflow;
      case '04':
        return Smartphone;
      default:
        return FlaskConical;
    }
  };

  const visibleDivisions =
    activeDivisionSlug === 'ALL'
      ? data.labDivisions
      : data.labDivisions.filter((d) => d.slug === activeDivisionSlug);

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Innovation Labs — LUNA DIGITAL LABS Research & Engineering Divisions"
        description="Explore specialized research and engineering divisions and live experiments at LUNA DIGITAL LABS."
        path="/labs"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs text-[#FFFFFF]">
            RESEARCH &amp; ENGINEERING DIVISIONS
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
            LUNA DIGITAL LABS Innovation Laboratory
          </h1>
          <p className="text-base text-[#FFFFFF] leading-relaxed">
            Our studio is organized into database-managed research and engineering divisions exploring emerging technologies and validating prototypes.
          </p>
        </div>

        {error ? (
          <ApiErrorBanner message={error} onRetry={refreshPublicData} />
        ) : loading ? (
          <LoadingSkeletonGrid count={3} columnsClass="grid-cols-1" />
        ) : data.labDivisions.length === 0 ? (
          <EmptyStateCard message="No active lab divisions published yet." />
        ) : (
          <>
            {/* Dynamic Interactive Division Selector */}
            <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-[#050505] border border-[#262626]">
              <button
                type="button"
                onClick={() => setActiveDivisionSlug('ALL')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeDivisionSlug === 'ALL'
                    ? 'bg-[#FFFFFF] text-[#050505]'
                    : 'text-[#FFFFFF] hover:text-[#FFFFFF]'
                }`}
              >
                All Lab Divisions ({data.labDivisions.length})
              </button>
              {data.labDivisions.map((div) => (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => setActiveDivisionSlug(div.slug)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeDivisionSlug === div.slug
                      ? 'bg-[#FFFFFF] text-[#050505]'
                      : 'text-[#FFFFFF] hover:text-[#FFFFFF]'
                  }`}
                >
                  {div.code}. {div.name}
                </button>
              ))}
            </div>

            {/* Interactive Lab Division Cards */}
            <div className="space-y-10">
              {visibleDivisions.map((lab) => {
                const Icon = getIconForCode(lab.code);
                const divisionExperiments = data.experiments.filter(
                  (exp) =>
                    exp.labDivisionId === lab.id ||
                    exp.divisionName.toUpperCase() === lab.name.toUpperCase()
                );
                const connectedProjects = data.projects.filter((p) =>
                  lab.projectSlugs.includes(p.slug)
                );

                return (
                  <section
                    key={lab.id}
                    className="rounded-3xl bg-[#050505] border border-[#262626] p-7 sm:p-10 space-y-8 hover:border-[#FFFFFF]/40 transition-colors"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      {/* Left: Identity & Description */}
                      <div className="lg:col-span-6 space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#050505] border border-[#FFFFFF]/40 flex items-center justify-center text-[#FFFFFF]">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="font-mono text-xs text-[#FFFFFF]">
                              DIVISION {lab.code}
                            </span>
                            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                              {lab.name}
                            </h2>
                          </div>
                        </div>

                        <p className="font-display text-base text-[#FFFFFF]">
                          {lab.tagline}
                        </p>

                        <p className="text-sm text-[#FFFFFF] leading-relaxed">
                          {lab.description}
                        </p>

                        {lab.technologies.length > 0 && (
                          <div className="pt-2 space-y-2">
                            <div className="font-mono text-xs text-[#FFFFFF]">
                              DIVISION TECHNOLOGY STACK
                            </div>
                            <div className="font-mono text-xs text-[#FFFFFF]">
                              {lab.technologies.join(' · ')}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right: Research Updates & Connected Projects */}
                      <div className="lg:col-span-6 space-y-6">
                        {lab.researchUpdates.length > 0 && (
                          <div className="p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
                            <div className="font-mono text-xs text-[#FFFFFF]">
                              RESEARCH UPDATES &amp; FOCUS
                            </div>
                            <ul className="space-y-2.5">
                              {lab.researchUpdates.map((update, idx) => (
                                <li
                                  key={idx}
                                  className="text-xs sm:text-sm text-[#FFFFFF] leading-relaxed flex items-start gap-2.5"
                                >
                                  <span className="font-mono text-xs text-[#FFFFFF] shrink-0">
                                    0{idx + 1}.
                                  </span>
                                  <span>{update}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="space-y-2.5">
                          <div className="font-mono text-xs text-[#FFFFFF]">
                            ASSOCIATED STUDIO PROJECTS
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            {connectedProjects.length > 0 ? (
                              connectedProjects.map((proj) => (
                                <Link
                                  key={proj.id}
                                  to={`/products/${proj.slug}`}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#050505] border border-[#262626] text-xs font-medium text-[#FFFFFF] hover:border-[#FFFFFF] hover:text-[#FFFFFF] transition-colors"
                                >
                                  <span>{proj.name}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              ))
                            ) : (
                              <Link
                                to="/products"
                                className="text-xs font-mono text-[#FFFFFF] hover:underline"
                              >
                                Browse Product Catalogue &rarr;
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Current Experiments inside this Division */}
                    <div className="pt-6 border-t border-[#262626] space-y-4">
                      <div className="font-mono text-xs text-[#FFFFFF]">
                        ACTIVE DIVISION EXPERIMENTS ({divisionExperiments.length})
                      </div>
                      {divisionExperiments.length === 0 ? (
                        <p className="text-xs text-[#FFFFFF]">
                          No active experiments at the moment.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {divisionExperiments.map((exp) => (
                            <div
                              key={exp.id}
                              className="p-5 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col justify-between space-y-4"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-mono text-[#FFFFFF]">
                                  <span className="text-[#FFFFFF]">{exp.code}</span>
                                  <span>{exp.status}</span>
                                </div>
                                <h3 className="font-display text-base font-bold text-[#FFFFFF]">
                                  {exp.title}
                                </h3>
                                <p className="text-xs text-[#FFFFFF] leading-relaxed">
                                  {exp.summary}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-[#262626] space-y-2">
                                <div className="flex items-center justify-between text-xs font-mono">
                                  <span className="text-[#FFFFFF]">
                                    {exp.technologies.join(' · ')}
                                  </span>
                                  {exp.progress !== null && exp.progress !== undefined && (
                                    <span className="text-[#FFFFFF] tabular-nums">
                                      {exp.progress}%
                                    </span>
                                  )}
                                </div>
                                {exp.progress !== null && exp.progress !== undefined && (
                                  <div className="w-full h-1.5 bg-[#050505] rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#FFFFFF]"
                                      style={{ width: `${Math.min(100, Math.max(0, exp.progress))}%` }}
                                    />
                                  </div>
                                )}
                                {exp.repositoryUrl && (
                                  <div className="pt-1">
                                    <a
                                      href={exp.repositoryUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs font-mono text-[#FFFFFF] hover:text-[#FFFFFF]"
                                    >
                                      <span>Repository Reference</span>
                                      <ArrowUpRight className="w-3 h-3" />
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
