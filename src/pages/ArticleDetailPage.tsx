import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Share2, Check, ArrowRight } from 'lucide-react';
import { fetchArticleBySlug } from '../lib/api';
import { ArticleRecord } from '../types/platform';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { ApiErrorBanner, LoadingSkeletonGrid } from '../components/StateFeedback';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<ArticleRecord | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadArticle = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchArticleBySlug(slug);
      setArticle(res.article);
      setRelatedArticles(res.related || []);
    } catch (err: any) {
      setArticle(null);
      setError(err.message || 'Journal article could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
    }
  };

  if (loading) {
    return (
      <div className="py-14 lg:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <LoadingSkeletonGrid count={2} columnsClass="grid-cols-1" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="py-24 max-w-3xl mx-auto px-4 space-y-6">
        <SeoHead
          title="Article Not Found — LUNA DIGITAL LABS Journal"
          description="The requested journal article could not be located."
          path={`/journal/${slug || ''}`}
        />
        {error && !error.toLowerCase().includes('not found') ? (
          <ApiErrorBanner message={error} onRetry={loadArticle} />
        ) : (
          <div className="text-center space-y-4">
            <h1 className="font-display text-3xl font-bold text-[#FFFFFF]">
              Journal Article Not Found
            </h1>
            <p className="text-sm text-[#FFFFFF]">
              This article is either unpublished or does not exist.
            </p>
          </div>
        )}
        <div className="text-center">
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-14 lg:py-20">
      <SeoHead
        title={`${article.title} — LUNA DIGITAL LABS Journal`}
        description={article.excerpt}
        path={`/journal/${article.slug}`}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#FFFFFF] hover:text-[#FFFFFF] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#050505] border border-[#262626] text-xs font-mono text-[#FFFFFF] hover:border-[#FFFFFF] transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#FFFFFF]" />
                <span className="text-[#FFFFFF]">Article Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#FFFFFF]" />
                <span>Share Article</span>
              </>
            )}
          </button>
        </div>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#FFFFFF]">
            <span className="text-[#FFFFFF]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readingTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>
              {new Date(article.publishedAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFFFF] tracking-tight leading-tight">
            {article.title}
          </h1>

          <p className="text-lg text-[#FFFFFF] leading-relaxed">
            {article.excerpt}
          </p>

          <div className="pt-4 border-t border-[#262626] flex items-center justify-between text-xs">
            <div>
              <span className="text-[#FFFFFF] font-semibold">{article.author}</span>
              <span className="text-[#FFFFFF]"> · {article.authorRole}</span>
            </div>
          </div>
        </header>

        {article.coverImage && (
          <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#050505] border border-[#262626]">
            <ResilientImage
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-8 sm:p-10 rounded-2xl bg-[#050505] border border-[#262626] space-y-5">
          {article.content.split('\n\n').map((block, index) => {
            if (block.startsWith('### ')) {
              return (
                <h2
                  key={index}
                  className="font-display text-xl sm:text-2xl font-bold text-[#FFFFFF] pt-4"
                >
                  {block.replace('### ', '')}
                </h2>
              );
            }
            return (
              <p
                key={index}
                className="text-base text-[#FFFFFF] leading-relaxed whitespace-pre-line"
              >
                {block}
              </p>
            );
          })}
        </div>

        {relatedArticles.length > 0 && (
          <section className="pt-8 border-t border-[#262626] space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#FFFFFF]">
              Related Journal Articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/journal/${rel.slug}`}
                  className="p-6 rounded-2xl bg-[#050505] border border-[#262626] hover:border-[#FFFFFF]/50 transition-colors flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[#FFFFFF]">
                      {rel.category} · {rel.readingTimeMinutes} min read
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-[#FFFFFF] leading-relaxed">
                      {rel.excerpt}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFFFFF]">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
