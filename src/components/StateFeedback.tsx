import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function LoadingSkeletonGrid({
  count = 3,
  columnsClass = 'grid-cols-1 md:grid-cols-3',
}: {
  count?: number;
  columnsClass?: string;
}) {
  return (
    <div className={`grid ${columnsClass} gap-6`} aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-[#050505] border border-[#262626] p-6 space-y-4 animate-pulse"
        >
          <div className="h-3 w-24 rounded bg-white/10" />
          <div className="h-6 w-3/4 rounded bg-white/10" />
          <div className="space-y-2">
            <div className="h-3 w-full rounded bg-white/5" />
            <div className="h-3 w-5/6 rounded bg-white/5" />
          </div>
          <div className="h-8 w-32 rounded-lg bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export function ApiErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="p-8 rounded-2xl bg-[#050505] border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-display text-base font-bold text-[#FFFFFF]">
            Unable to load database records
          </div>
          <p className="text-xs text-[#FFFFFF]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Request</span>
        </button>
      )}
    </div>
  );
}

export function EmptyStateCard({
  message,
  description,
  actionLabel,
  onAction,
}: {
  message: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="p-12 rounded-2xl bg-[#050505] border border-[#262626] text-center space-y-3">
      <p className="font-display text-lg font-semibold text-[#FFFFFF]">{message}</p>
      {description && <p className="text-xs text-[#FFFFFF] max-w-md mx-auto">{description}</p>}
      {actionLabel && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className="px-4 py-2 text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] rounded-lg hover:bg-[#A1A1AA] hover:text-[#000000] transition-colors"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
