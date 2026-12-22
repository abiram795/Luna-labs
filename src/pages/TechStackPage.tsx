import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { TechLogo } from '../components/TechLogo';

const STACK_ITEMS = [
  { name: 'React', category: 'Frontend UI' },
  { name: 'Next.js', category: 'Full-Stack Framework' },
  { name: 'TypeScript', category: 'Type-Safe Language' },
  { name: 'Python', category: 'AI & Automation' },
  { name: 'Supabase', category: 'Database & Auth' },
  { name: 'Firebase', category: 'Cloud & Hosting' },
  { name: 'Node.js', category: 'Backend Runtime' },
  { name: 'Tailwind CSS', category: 'Design System' },
];

export function TechStackPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <SeoHead
        title="Tech Stack — LUNA DIGITAL LABS"
        description="Core technologies, frameworks, and infrastructure powering LUNA DIGITAL LABS."
        path="/tech-stack"
      />
      <div className="space-y-2 border-b border-[#262626] pb-6">
        <div className="font-mono text-xs text-[#FF163D] uppercase tracking-wider">
          STUDIO INFRASTRUCTURE
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
          Technology Stack
        </h1>
        <p className="text-sm text-[#A1A1AA] max-w-2xl">
          Core languages, frameworks, and cloud platforms used across LUNA DIGITAL LABS products and experiments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STACK_ITEMS.map((item) => (
          <div
            key={item.name}
            className="p-5 rounded-xl bg-[#101010] border border-[#262626] lab-card-glow space-y-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#050505] border border-[#262626] flex items-center justify-center">
              <TechLogo name={item.name} className="w-6 h-6" />
            </div>
            <div>
              <div className="font-display text-base font-bold text-[#FFFFFF]">
                {item.name}
              </div>
              <div className="font-mono text-xs text-[#A1A1AA] mt-0.5">
                {item.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
