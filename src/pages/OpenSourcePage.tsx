import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowRight,
  GitFork,
  Star,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SeoHead } from '../components/SeoHead';
import {
  ApiErrorBanner,
  EmptyStateCard,
  LoadingSkeletonGrid,
} from '../components/StateFeedback';

interface LiveGithubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

interface LiveGithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

export function OpenSourcePage() {
  const { data, loading, error, refreshPublicData } = usePlatform();
  const [githubProfile, setGithubProfile] = useState<LiveGithubProfile | null>(null);
  const [githubRepos, setGithubRepos] = useState<LiveGithubRepo[]>([]);
  const [apiState, setApiState] = useState<'loading' | 'live' | 'unavailable'>('loading');

  const githubUrl = data.settings?.githubUrl || '';

  const fetchLiveGithubData = async () => {
    setApiState('loading');
    try {
      const [profileRes, reposRes] = await Promise.all([
        fetch('https://api.github.com/users/abiram795'),
        fetch('https://api.github.com/users/abiram795/repos?sort=updated&per_page=12'),
      ]);

      if (!profileRes.ok || !reposRes.ok) {
        setApiState('unavailable');
        return;
      }

      const profileJson = await profileRes.json();
      const reposJson = await reposRes.json();
      setGithubProfile(profileJson);
      if (Array.isArray(reposJson)) {
        setGithubRepos(reposJson);
      }
      setApiState('live');
    } catch {
      setApiState('unavailable');
    }
  };

  useEffect(() => {
    fetchLiveGithubData();
  }, []);

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title="Open Source & GitHub (@abiram795) — LUNA DIGITAL LABS"
        description="Explore open-source software repositories and real-time GitHub contributions by Abiram Sureshbabu (@abiram795)."
        path="/open-source"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header & Official GitHub Profile Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 space-y-4">
            <div className="font-mono text-xs text-[#FFFFFF]">
              OPEN SOURCE ENGINEERING · GITHUB @ABIRAM795
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight">
              Open Source Showcase &amp; Repositories
            </h1>
            <p className="text-base text-[#FFFFFF] leading-relaxed">
              Curated repositories stored in our database alongside live public repository telemetry from GitHub (<strong className="text-[#FFFFFF]">abiram795</strong>).
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors"
              >
                <span>Open GitHub Profile (@abiram795)</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={fetchLiveGithubData}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-mono text-[#FFFFFF] bg-[#050505] border border-[#262626] hover:border-[#FFFFFF] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#FFFFFF]" />
                <span>Refresh Live GitHub API</span>
              </button>
            </div>
          </div>

          {/* Live GitHub Profile Card (strictly real API telemetry, zero invented numbers) */}
          <div className="lg:col-span-5">
            <div className="p-7 rounded-2xl bg-[#050505] border border-[#262626] h-full flex flex-col justify-between space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#050505] border border-[#FFFFFF]/40 flex items-center justify-center text-[#FFFFFF]">
                    <Terminal className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-display text-base font-bold text-[#FFFFFF]">
                      github.com/abiram795
                    </div>
                    <div className="font-mono text-xs text-[#FFFFFF]">
                      {data.settings?.founderName || 'Abiram Sureshbabu'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#FFFFFF]">
                  {apiState === 'live'
                    ? 'LIVE GITHUB API'
                    : apiState === 'loading'
                    ? 'QUERYING API...'
                    : 'API RATE LIMITED'}
                </span>
              </div>

              {apiState === 'live' && githubProfile ? (
                <div className="space-y-4">
                  {githubProfile.bio && (
                    <p className="text-xs text-[#FFFFFF] leading-relaxed">
                      {githubProfile.bio}
                    </p>
                  )}
                  <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#262626]">
                    <div>
                      <div className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums">
                        {githubProfile.public_repos}
                      </div>
                      <div className="text-[11px] text-[#FFFFFF]">Public Repos</div>
                    </div>
                    <div>
                      <div className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums">
                        {githubProfile.followers}
                      </div>
                      <div className="text-[11px] text-[#FFFFFF]">Followers</div>
                    </div>
                    <div>
                      <div className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums">
                        {githubProfile.following}
                      </div>
                      <div className="text-[11px] text-[#FFFFFF]">Following</div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#FFFFFF] leading-relaxed">
                  {apiState === 'loading'
                    ? 'Fetching real-time repository telemetry from api.github.com/users/abiram795...'
                    : 'Live GitHub telemetry is temporarily unavailable or rate-limited in this browser session.'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Studio Curated Featured Repositories from PostgreSQL */}
        <div className="space-y-6">
          <div>
            <span className="font-mono text-xs text-[#FFFFFF]">
              01. CURATED REPOSITORIES (DATABASE MANAGED)
            </span>
            <h2 className="font-display text-2xl font-bold text-[#FFFFFF] mt-1">
              Open-Source Repositories
            </h2>
          </div>

          {error ? (
            <ApiErrorBanner message={error} onRetry={refreshPublicData} />
          ) : loading ? (
            <LoadingSkeletonGrid count={2} columnsClass="grid-cols-1 md:grid-cols-2" />
          ) : data.openSourceRepositories.length === 0 ? (
            <EmptyStateCard message="No open-source repositories published yet." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.openSourceRepositories.map((repo) => (
                <article
                  key={repo.id}
                  className="p-7 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col justify-between space-y-5 hover:border-[#FFFFFF]/50 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-[#FFFFFF]">
                      <span className="text-[#FFFFFF]">{repo.initiativeCategory}</span>
                      <span>{repo.language}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#FFFFFF]">
                      {repo.fullName}
                    </h3>
                    <p className="text-sm text-[#FFFFFF] leading-relaxed">
                      {repo.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#262626] flex flex-wrap items-center justify-between gap-4">
                    <div className="font-mono text-xs text-[#FFFFFF]">
                      {repo.topics.join(' · ')}
                    </div>
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFFFF] hover:underline"
                    >
                      <span>Inspect on GitHub</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Live GitHub API Repositories (When Available) */}
        {apiState === 'live' && githubRepos.length > 0 && (
          <div className="space-y-6">
            <div>
              <span className="font-mono text-xs text-[#FFFFFF]">
                02. LIVE GITHUB API REPOSITORY STREAM (@ABIRAM795)
              </span>
              <h2 className="font-display text-2xl font-bold text-[#FFFFFF] mt-1">
                Public Repositories Fetched from GitHub
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {githubRepos.map((repo) => (
                <article
                  key={repo.id}
                  className="p-6 rounded-2xl bg-[#050505] border border-[#262626] flex flex-col justify-between space-y-4 hover:border-[#FFFFFF]/40 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono text-[#FFFFFF]">
                      <span className="text-[#FFFFFF]">{repo.language || 'Code'}</span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{repo.stargazers_count}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{repo.forks_count}</span>
                        </span>
                      </div>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#FFFFFF] break-words">
                      {repo.name}
                    </h3>

                    {repo.description && (
                      <p className="text-xs text-[#FFFFFF] leading-relaxed">
                        {repo.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#262626] flex items-center justify-between text-xs">
                    <span className="font-mono text-[#FFFFFF]">
                      Updated {new Date(repo.updated_at).toLocaleDateString()}
                    </span>
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#FFFFFF] hover:underline"
                    >
                      <span>View Repo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Open-Source Collaboration CTA */}
        <div className="p-8 sm:p-10 rounded-3xl bg-[#050505] border border-[#FFFFFF]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-[#FFFFFF]">
              Collaborate on Open-Source Engineering
            </h2>
            <p className="text-sm text-[#FFFFFF]">
              Interested in contributing to an LUNA DIGITAL LABS repository or co-developing an open-source technical experiment? Reach out directly.
            </p>
          </div>
          <Link
            to="/about?subject=Open%20Source%20Collaboration"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors whitespace-nowrap"
          >
            <span>Propose Collaboration</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
