import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Edit3,
  CheckCircle2,
  Layers,
  Cpu,
  Compass,
} from 'lucide-react';
import { fetchProjectBySlug } from '../lib/api';
import { ProjectImageRecord, ProjectRecord } from '../types/platform';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { ApiErrorBanner, LoadingSkeletonGrid } from '../components/StateFeedback';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [screenshots, setScreenshots] = useState<ProjectImageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProjectBySlug(slug);
      setProject(res.project);
      setScreenshots(res.images || []);
    } catch (err: any) {
      setProject(null);
      setError(err.message || 'Project record could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) {
    return (
      <div className="py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <LoadingSkeletonGrid count={3} columnsClass="grid-cols-1 md:grid-cols-3" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="py-24 max-w-4xl mx-auto px-4 space-y-6">
        <SeoHead
          title="Project Not Found — LUNA DIGITAL LABS"
          description="The requested project record could not be located."
          path={`/products/${slug || ''}`}
        />
        {error && error.toLowerCase().includes('not found') === false ? (
          <ApiErrorBanner message={error} onRetry={loadDetail} />
        ) : (
          <div className="text-center space-y-6">
            <h1 className="font-display text-3xl font-bold text-[#FFFFFF]">
              Project Record Not Found
            </h1>
            <p className="text-sm text-[#FFFFFF]">
              The project &ldquo;{slug}&rdquo; is either unpublished or does not exist.
            </p>
          </div>
        )}
        <div className="text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Products</span>
          </Link>
        </div>
      </div>
    );
  }

  const galleryImages =
    screenshots.length > 0
      ? screenshots
      : project.thumbnailUrl || project.coverImage
      ? [
          {
            id: 'primary-visual',
            projectId: project.id,
            imageUrl: project.thumbnailUrl || project.coverImage || '',
            caption: project.name,
            displayOrder: 1,
          },
        ]
      : [];

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title={`${project.name} — LUNA DIGITAL LABS Product Case Study`}
        description={project.shortDescription}
        path={`/products/${project.slug}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Back Breadcrumb & Admin Edit Shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#FFFFFF] hover:text-[#FFFFFF] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products Catalogue</span>
          </Link>
        </div>

        {/* 1. Project Introduction & Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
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

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
                {project.name}
              </h1>

              <p className="text-base sm:text-lg text-[#FFFFFF] leading-relaxed">
                {project.shortDescription}
              </p>

              {(project.fullDescription || project.introduction) && (
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.fullDescription || project.introduction}
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-[#262626] space-y-5">
              {project.technologies.length > 0 && (
                <div>
                  <div className="font-mono text-xs text-[#FFFFFF] mb-2">
                    TECHNOLOGY STACK
                  </div>
                  <div className="font-mono text-sm text-[#FFFFFF]">
                    {project.technologies.join(' · ')}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors"
                  >
                    <span>Launch Live Demo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-[#FFFFFF] bg-[#050505] border border-[#262626] hover:border-[#FFFFFF] transition-colors"
                  >
                    <span>GitHub Repository</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#262626] bg-[#050505] h-full min-h-[300px]">
              <ResilientImage
                src={project.thumbnailUrl || project.coverImage}
                alt={project.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 2. Problem Statement & 3. Proposed Solution */}
        {(project.problemStatement || project.proposedSolution) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {project.problemStatement && (
              <div className="p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
                <div className="font-mono text-xs text-[#FFFFFF]">01. PROBLEM STATEMENT</div>
                <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
                  Domain Challenge
                </h2>
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.problemStatement}
                </p>
              </div>
            )}

            {project.proposedSolution && (
              <div className="p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
                <div className="font-mono text-xs text-[#FFFFFF]">02. PROPOSED SOLUTION</div>
                <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
                  Engineering Approach
                </h2>
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.proposedSolution}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 4. Key Features & 6. Architecture */}
        {(project.keyFeatures.length > 0 || project.architecture) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {project.keyFeatures.length > 0 && (
              <div className="lg:col-span-6 p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#FFFFFF]">03. KEY FEATURES</span>
                  <CheckCircle2 className="w-5 h-5 text-[#FFFFFF]" />
                </div>
                <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
                  Capabilities &amp; Highlights
                </h2>
                <ul className="space-y-3 pt-2">
                  {project.keyFeatures.map((feat, i) => (
                    <li key={i} className="text-sm text-[#FFFFFF] flex items-start gap-3">
                      <span className="font-mono text-xs text-[#FFFFFF] mt-0.5">
                        0{i + 1}.
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.architecture && (
              <div className="lg:col-span-6 p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#FFFFFF]">04. SYSTEM ARCHITECTURE</span>
                  <Layers className="w-5 h-5 text-[#FFFFFF]" />
                </div>
                <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
                  Technical Architecture &amp; Data Flow
                </h2>
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.architecture}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 7. Screenshots & 8. Video Demonstrations */}
        {(galleryImages.length > 0 || project.videoDemoUrl) && (
          <div className="space-y-6">
            <div>
              <span className="font-mono text-xs text-[#FFFFFF]">05. VISUAL GALLERY</span>
              <h2 className="font-display text-2xl font-bold text-[#FFFFFF] mt-1">
                Screenshots &amp; Media
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {galleryImages.map((shot) => (
                <figure
                  key={shot.id}
                  className="rounded-2xl overflow-hidden bg-[#050505] border border-[#262626]"
                >
                  <div className="aspect-[16/10] w-full bg-[#050505]">
                    <ResilientImage
                      src={shot.imageUrl}
                      alt={shot.caption || project.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {shot.caption && (
                    <figcaption className="p-4 text-xs font-mono text-[#FFFFFF] border-t border-[#262626]">
                      {shot.caption}
                    </figcaption>
                  )}
                </figure>
              ))}

              {project.videoDemoUrl && (
                <div className="p-8 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col justify-center space-y-3">
                  <div className="font-mono text-xs text-[#FFFFFF]">VIDEO DEMONSTRATION</div>
                  <p className="text-sm text-[#FFFFFF]">
                    A video demonstration is attached to this project:
                  </p>
                  <a
                    href={project.videoDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFFFF] hover:underline"
                  >
                    <span>Watch Video Demonstration</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 9. Development Journey, 10. Challenges & 11. Future Roadmap */}
        {(project.developmentJourney || project.challenges || project.futureRoadmap) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {project.developmentJourney && (
              <div className="p-7 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#FFFFFF]">06. MILESTONES</span>
                  <Cpu className="w-4 h-4 text-[#FFFFFF]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                  Development Journey
                </h3>
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.developmentJourney}
                </p>
              </div>
            )}

            {project.challenges && (
              <div className="p-7 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#FFFFFF]">07. ENGINEERING NOTES</span>
                  <Layers className="w-4 h-4 text-[#FFFFFF]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                  Technical Challenges
                </h3>
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.challenges}
                </p>
              </div>
            )}

            {project.futureRoadmap && (
              <div className="p-7 rounded-2xl bg-[#050505] border border-[#262626] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#FFFFFF]">08. NEXT RELEASES</span>
                  <Compass className="w-4 h-4 text-[#FFFFFF]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                  Future Roadmap
                </h3>
                <p className="text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {project.futureRoadmap}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
