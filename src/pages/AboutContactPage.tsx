import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Brain,
  Box,
  FlaskConical,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SeoHead } from '../components/SeoHead';

const FOUNDER_AVATAR_URL =
  'https://res.cloudinary.com/e8ovtitt/image/upload/v1794837229/proffesonal_image_okaxsd.jpg';

export function AboutContactPage() {
  const { data } = usePlatform();
  const settings = data.settings;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-14">
      <SeoHead
        title="About LUNA DIGITAL LABS — Studio, Founder & Contact"
        description="LUNA DIGITAL LABS is an independent technology and innovation studio founded by Abiram Sureshbabu."
        path="/about"
      />

      {/* SECTION 1: HERO */}
      <section className="rounded-xl border border-[#262626] bg-[#0A0A0A] lab-grid-bg p-6 sm:p-10 lg:p-12 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101010] border border-[#262626] font-mono text-[11px] text-[#A1A1AA]">
          <span className="w-2 h-2 rounded-full bg-[#FF163D]" />
          <span>ABOUT THE STUDIO</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FFFFFF] max-w-4xl leading-[1.06]">
          WE BUILD BEYOND <span className="text-[#FF163D]">POSSIBILITIES.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#A1A1AA] max-w-2xl leading-relaxed">
          LUNA DIGITAL LABS is an independent technology and innovation studio focused on building
          software products, exploring emerging technologies, and transforming ideas into meaningful
          digital experiences.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#FF163D] hover:bg-[#D90429] transition-colors"
          >
            <span>Discover Our Work</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#founder"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#101010] border border-[#262626] hover:border-[#FF163D] transition-colors"
          >
            <span>Meet the Founder</span>
          </a>
        </div>
      </section>

      {/* SECTION 2: ABOUT THE STUDIO (Bento Grid) */}
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="font-mono text-xs text-[#FF163D] uppercase">01. STUDIO IDENTITY</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
            MORE THAN JUST A DEVELOPMENT SPACE.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            'Software Product Development',
            'AI-Powered Applications',
            'Full-Stack Engineering',
            'Technical Experiments',
            'Digital Innovation',
            'Research & Exploration',
          ].map((item, idx) => (
            <div
              key={item}
              className="p-5 rounded-xl bg-[#101010] border border-[#262626] lab-card-glow space-y-2"
            >
              <div className="font-mono text-xs text-[#FF163D]">0{idx + 1}</div>
              <div className="font-display text-base font-bold text-[#FFFFFF]">{item}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: FOUNDER PROFILE */}
      <section id="founder" className="rounded-xl border border-[#262626] bg-[#0A0A0A] p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4">
            <div className="rounded-xl overflow-hidden border border-[#262626] bg-[#101010] aspect-[4/5] max-w-xs mx-auto">
              <img
                src={FOUNDER_AVATAR_URL}
                alt="Abiram Sureshbabu — Founder & Developer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="font-mono text-xs text-[#FF163D] uppercase">
              THE PERSON BEHIND THE LAB.
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                {settings?.founderName || 'Abiram Sureshbabu'}
              </h2>
              <div className="font-mono text-xs text-[#A1A1AA] mt-1">
                {settings?.founderRole || 'Founder & Developer'}
              </div>
            </div>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Independent software developer and AI builder focused on full-stack engineering,
              applied artificial intelligence, and turning experimental concepts into functional
              digital products at LUNA DIGITAL LABS.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://github.com/abiram795"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
              >
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.linkedin.com/in/abiram-sureshbabu/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://abiramsureshbabu-portfolio.cv/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101010] border border-[#262626] hover:border-[#FF163D] text-xs font-medium text-[#FFFFFF] transition-colors"
              >
                <span>Portfolio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: WHAT WE DO */}
      <section className="space-y-6">
        <div className="font-mono text-xs text-[#FF163D] uppercase">02. CAPABILITIES</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'SOFTWARE ENGINEERING',
              desc: 'Building modern and scalable software applications.',
              icon: Code2,
            },
            {
              title: 'ARTIFICIAL INTELLIGENCE',
              desc: 'Exploring AI-powered products and intelligent solutions.',
              icon: Brain,
            },
            {
              title: 'PRODUCT DEVELOPMENT',
              desc: 'Transforming ideas into functional digital products.',
              icon: Box,
            },
            {
              title: 'EXPERIMENTAL INNOVATION',
              desc: 'Exploring new technologies, prototypes, and concepts.',
              icon: FlaskConical,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="p-5 rounded-xl bg-[#101010] border border-[#262626] lab-card-glow space-y-3"
              >
                <div className="w-9 h-9 rounded-lg bg-[#FF163D]/10 border border-[#FF163D]/30 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#FF163D]" />
                </div>
                <h3 className="font-display text-sm font-bold text-[#FFFFFF]">{card.title}</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: MISSION & VISION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 sm:p-8 rounded-xl bg-[#101010] border border-[#262626] space-y-2.5">
          <div className="font-mono text-xs text-[#FF163D] uppercase">MISSION</div>
          <p className="font-display text-lg font-semibold text-[#FFFFFF] leading-relaxed">
            Transform creative ideas into useful, accessible, and meaningful software solutions.
          </p>
        </div>
        <div className="p-6 sm:p-8 rounded-xl bg-[#0A0A0A] border border-[#262626] space-y-2.5">
          <div className="font-mono text-xs text-[#FF163D] uppercase">VISION</div>
          <p className="font-display text-lg font-semibold text-[#FFFFFF] leading-relaxed">
            Build an innovation-driven environment where technology, creativity, and engineering
            come together.
          </p>
        </div>
      </section>

      {/* SECTION 6: CORE FOCUS */}
      <section className="space-y-4">
        <div className="font-mono text-xs text-[#FF163D] uppercase">03. CORE FOCUS</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            'AI & Machine Learning',
            'Full-Stack Development',
            'Web Technologies',
            'Software Engineering',
            'Cloud & Backend Systems',
            'Digital Product Innovation',
          ].map((focus) => (
            <div
              key={focus}
              className="px-4 py-3 rounded-lg bg-[#101010] border border-[#262626] font-mono text-xs text-[#FFFFFF]"
            >
              {focus}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 7: PHILOSOPHY */}
      <section className="rounded-xl border border-[#262626] bg-[#0A0A0A] p-8 sm:p-12 text-center space-y-2">
        <div className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#FFFFFF]">
          DREAM.
        </div>
        <div className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#A1A1AA]">
          BUILD.
        </div>
        <div className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#FF163D]">
          INNOVATE.
        </div>
      </section>

      {/* SECTION 8: CLOSING CTA */}
      <section className="rounded-xl border border-[#262626] bg-[#0A0A0A] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs text-[#FF163D] uppercase">LUNA DIGITAL LABS</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF] mt-1">
            BUILDING BEYOND POSSIBILITIES.
          </h2>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#FF163D] hover:bg-[#D90429] transition-colors w-fit"
        >
          <span>Explore Our Projects</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
