import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Code2, ArrowRight, Mail } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function CommunityPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <SeoHead
        title="Community — LUNA DIGITAL LABS"
        description="Collaborate, contribute, and connect with LUNA DIGITAL LABS."
        path="/community"
      />
      <div className="space-y-2 border-b border-[#262626] pb-6">
        <div className="font-mono text-xs text-[#FF163D] uppercase tracking-wider">
          OPEN COLLABORATION
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
          Community &amp; Collaboration
        </h1>
        <p className="text-sm text-[#A1A1AA] max-w-2xl">
          LUNA DIGITAL LABS welcomes builders, researchers, and engineers interested in open-source software and applied AI.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl bg-[#101010] border border-[#262626] space-y-3">
          <Code2 className="w-5 h-5 text-[#FF163D]" />
          <h2 className="font-display text-lg font-bold text-[#FFFFFF]">Open Source</h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Explore public repositories, tools, and developer utilities released by LUNA DIGITAL LABS.
          </p>
          <Link
            to="/open-source"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF163D] hover:underline"
          >
            <span>Browse Repositories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 rounded-xl bg-[#101010] border border-[#262626] space-y-3">
          <Users className="w-5 h-5 text-[#FF163D]" />
          <h2 className="font-display text-lg font-bold text-[#FFFFFF]">Research &amp; Ideas</h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Follow ongoing experiments, prototypes, and technical explorations in our innovation labs.
          </p>
          <Link
            to="/labs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF163D] hover:underline"
          >
            <span>Explore Labs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 rounded-xl bg-[#101010] border border-[#262626] space-y-3">
          <Mail className="w-5 h-5 text-[#FF163D]" />
          <h2 className="font-display text-lg font-bold text-[#FFFFFF]">Direct Contact</h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Have an idea worth building or want to collaborate on a project? Reach out directly.
          </p>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF163D] hover:underline"
          >
            <span>Contact Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
