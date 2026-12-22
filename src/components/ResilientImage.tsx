import React, { useState } from 'react';
import { Terminal } from 'lucide-react';

interface ResilientImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#050505] via-[#0B1114] to-[#050505] border border-[#262626] p-6 text-center ${className}`}
      >
        <div className="w-10 h-10 rounded-lg border border-[#FFFFFF]/30 bg-[#FFFFFF]/5 flex items-center justify-center mb-3">
          <Terminal className="w-5 h-5 text-[#FFFFFF]" />
        </div>
        <span className="font-display text-sm font-medium text-[#FFFFFF]">
          {fallbackLabel || alt}
        </span>
        <span className="font-mono text-xs text-[#FFFFFF] mt-1">
          LUNA DIGITAL LABS VISUAL RECORD
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
