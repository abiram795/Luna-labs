import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FolderKanban,
  FlaskConical,
  GitBranch,
  Terminal,
  FileText,
  Users,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ResilientImage } from '../components/ResilientImage';
import { TechLogo } from '../components/TechLogo';
import { SeoHead } from '../components/SeoHead';
import { EmptyStateCard, LoadingSkeletonGrid } from '../components/StateFeedback';

const TECH_STACK_ITEMS = [
  { name: 'React', category: 'UI' },
  { name: 'Next.js', category: 'Framework' },
  { name: 'TypeScript', category: 'Language' },
  { name: 'Python', category: 'AI / ML' },
  { name: 'Supabase', category: 'Database' },
  { name: 'Firebase', category: 'Cloud' },
  { name: 'Node.js', category: 'Runtime' },
  { name: 'Tailwind', category: 'Styling' },
];

export function HomePage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const settings = data.settings;

  const featuredProjects = data.projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects =
    featuredProjects.length > 0 ? featuredProjects : data.projects.slice(0, 3);
  const latestArticles = data.articles.slice(0, 3);

  const stats = [
    { label: 'Projects', value: data.projects.length, icon: FolderKanban, to: '/projects' },
    { label: 'Innovation Labs', value: data.labDivisions.length, icon: FlaskConical, to: '/labs' },
    { label: 'Open Source', value: data.openSourceRepositories.length, icon: GitBranch, to: '/open-source' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <SeoHead
        title={settings?.seoTitle || 'LUNA DIGITAL LABS — Building Beyond Possibilities.'}
        description={
          settings?.seoDescription ||
          'An independent technology studio dedicated to building innovative software products, exploring emerging technologies, and transforming creative ideas into real-world solutions.'
        }
        path="/"
      />

      {error && (
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-lg bg-[#101010] border border-[#262626] text-xs text-[#A1A1AA]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF163D]" />
            <span>Studio data connection unavailable. Showing offline shell.</span>
          </div>
          <button
            type="button"
            onClick={refreshPublicData}
            className="px-3 py-1 rounded bg-[#242424] text-white hover:bg-[#FF163D] transition-colors font-mono text-[11px]"
          >
            Retry
          </button>
        </div>
      )}

      {/* HERO + SATURN VISUAL + 3 STAT CARDS */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Hero Panel */}
        <div className="xl:col-span-9 rounded-xl border border-[#262626] bg-[#0A0A0A] lab-grid-bg p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden relative">
          <div className="lg:col-span-7 space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101010] border border-[#262626] font-mono text-[11px] text-[#A1A1AA] uppercase">
              <span className="w-2 h-2 rounded-full bg-[#FF163D]" />
              <span>SOFTWARE INNOVATION LAB</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FFFFFF] leading-[1.05]">
              LUNA <span className="text-[#FF163D]">LABS</span>
            </h1>

            <p className="font-display text-base sm:text-lg font-medium text-[#FFFFFF]">
              WHERE IDEAS, TALENT &amp; INNOVATION MEET.
            </p>

            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed max-w-xl">
              An independent technology studio dedicated to building innovative software products,
              exploring emerging technologies, and transforming creative ideas into real-world solutions.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/labs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#FF163D] hover:bg-[#D90429] transition-colors"
              >
                <span>Explore Labs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#101010] border border-[#262626] hover:border-[#FF163D] transition-colors"
              >
                <span>View Projects</span>
              </Link>
            </div>
          </div>

          {/* Right: Original LUNA DIGITAL LABS Logo Showcase */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <div className="relative w-full max-w-[300px] aspect-square rounded-2xl border border-[#262626] bg-[#101010] lab-grid-bg flex items-center justify-center p-8 overflow-hidden">
              <div className="absolute inset-6 rounded-full bg-[#FF163D]/12 blur-2xl pointer-events-none" />
              <img
                src="https://res.cloudinary.com/e8ovtitt/image/upload/v1796702292/f6e0872a-7b30-4e3c-835d-0e908a09093e_mtg8bk.png"
                alt="LUNA DIGITAL LABS Official Logo"
                className="relative z-10 w-full max-h-48 object-contain drop-shadow-[0_0_24px_rgba(255,22,61,0.22)] transition-transform duration-300 hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>

        {/* Right 3 Compact Statistic Cards */}
        <div className="xl:col-span-3 grid grid-cols-3 xl:grid-cols-1 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.label}
                to={s.to}
                className="rounded-xl border border-[#262626] bg-[#101010] px-4 py-4 flex items-center gap-3.5 lab-card-glow"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FF163D]/10 border border-[#FF163D]/30 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#FF163D]" />
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums leading-none">
                    {loading ? '—' : s.value}
                  </div>
                  <div className="text-xs text-[#A1A1AA] mt-1">{s.label}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PROJECTS (8 cols) + TECH STACK (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-xl border border-[#262626] bg-[#0A0A0A] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FF163D]" />
              <h2 className="font-display text-base font-bold text-[#FFFFFF]">
                Featured Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-mono text-[#A1A1AA] hover:text-[#FF163D]"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeletonGrid count={3} columnsClass="grid-cols-1 md:grid-cols-3" />
          ) : displayProjects.length === 0 ? (
            <EmptyStateCard message="No published projects yet." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {displayProjects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.slug}`}
                  className="group rounded-xl border border-[#262626] bg-[#101010] overflow-hidden flex flex-col lab-card-glow"
                >
                  <div className="h-32 bg-[#050505] border-b border-[#262626] overflow-hidden">
                    <ResilientImage
                      src={project.thumbnailUrl}
                      alt={project.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="font-display text-sm font-bold text-[#FFFFFF] group-hover:text-[#FF163D] transition-colors">
                        {project.name}
                      </div>
                      <p className="text-xs text-[#A1A1AA] mt-1 line-clamp-2">
                        {project.shortDescription}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#262626]">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#050505] border border-[#262626] text-[#A1A1AA]">
                        {project.category}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#A1A1AA] group-hover:text-[#FF163D]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Dedicated Tech Stack Icon Grid */}
        <div className="xl:col-span-4 rounded-xl border border-[#262626] bg-[#0A0A0A] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FF163D]" />
              <h2 className="font-display text-base font-bold text-[#FFFFFF]">
                Tech Stack
              </h2>
            </div>
            <Link
              to="/tech-stack"
              className="inline-flex items-center gap-1 text-xs font-mono text-[#A1A1AA] hover:text-[#FF163D]"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-4 gap-2.5">
            {TECH_STACK_ITEMS.map((tech) => (
              <div
                key={tech.name}
                className="p-3 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D]/60 transition-colors flex flex-col items-center justify-center text-center gap-1.5"
              >
                <TechLogo name={tech.name} className="w-6 h-6" />
                <span className="font-mono text-[11px] font-medium text-[#FFFFFF]">
                  {tech.name}
                </span>
                <span className="text-[9px] text-[#A1A1AA]">{tech.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM BENTO ROW: LAB OVERVIEW + RECENT ACTIVITY + QUICK ACCESS + MOUNTAIN QUOTE */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        {/* Lab Overview */}
        <div className="xl:col-span-3 rounded-xl border border-[#262626] bg-[#0A0A0A] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FF163D]" />
              <h2 className="font-display text-sm font-bold text-[#FFFFFF]">
                Lab Overview
              </h2>
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              LUNA DIGITAL LABS is an independent innovation studio built to explore modern
              technologies, engineer real-world solutions, and push creative boundaries.
            </p>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-semibold text-[#FFFFFF] w-fit transition-colors"
          >
            <span>Learn More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="xl:col-span-3 rounded-xl border border-[#262626] bg-[#0A0A0A] p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FF163D]" />
              <h2 className="font-display text-sm font-bold text-[#FFFFFF]">
                Recent Activity
              </h2>
            </div>
            <Link
              to="/journal"
              className="text-[11px] font-mono text-[#A1A1AA] hover:text-[#FF163D]"
            >
              View All →
            </Link>
          </div>

          {latestArticles.length === 0 ? (
            <EmptyStateCard message="No recent studio updates published yet." />
          ) : (
            <div className="space-y-2.5">
              {latestArticles.map((art) => (
                <Link
                  key={art.id}
                  to={`/journal/${art.slug}`}
                  className="flex items-start gap-2.5 group"
                >
                  <span className="w-2 h-2 rounded-full bg-[#FF163D] mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#FFFFFF] group-hover:text-[#FF163D] truncate">
                      {art.title}
                    </div>
                    <div className="font-mono text-[10px] text-[#A1A1AA]">
                      {art.category}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Access */}
        <div className="xl:col-span-3 rounded-xl border border-[#262626] bg-[#0A0A0A] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#FF163D]" />
            <h2 className="font-display text-sm font-bold text-[#FFFFFF]">
              Quick Access
            </h2>
          </div>
          <div className="space-y-2">
            <Link
              to="/labs"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
            >
              <Terminal className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Open Terminal</span>
            </Link>
            <a
              href={settings?.portfolioUrl || 'https://abiramsureshbabu-portfolio.cv/'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>View Resume</span>
            </a>
            <Link
              to="/projects"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
            >
              <FolderKanban className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Explore Projects</span>
            </Link>
            <Link
              to="/community"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Join Community</span>
            </Link>
          </div>
        </div>

        {/* Mountain Corner Visual Quote Panel */}
        <div className="xl:col-span-3 rounded-xl border border-[#262626] bg-[#050505] p-5 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <svg
            viewBox="0 0 300 120"
            className="absolute bottom-0 left-0 right-0 w-full h-24 opacity-80 pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mountainHorizon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF163D" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#050505" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="300" height="120" fill="url(#mountainHorizon)" />
            <path d="M0 120 L55 55 L110 95 L185 35 L250 85 L300 50 L300 120 Z" fill="#101010" />
            <path d="M0 120 L80 75 L145 105 L220 60 L300 100 L300 120 Z" fill="#0A0A0A" />
          </svg>

          <div className="relative z-10 space-y-2">
            <div className="font-display text-2xl font-bold text-[#FF163D] leading-none">
              &ldquo;
            </div>
            <p className="font-display text-sm font-semibold text-[#FFFFFF]">
              Dream. Build. Innovate.
            </p>
            <div className="font-mono text-[11px] text-[#A1A1AA]">
              — LUNA DIGITAL LABS
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
