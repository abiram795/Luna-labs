import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  FlaskConical,
  Lightbulb,
  Cpu,
  Trophy,
  Microscope,
  BookOpen,
  Users,
  Info,
  Mail,
  Search,
  Menu,
  X,
  ArrowRight,
  Activity,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

const LOGO_URL =
  'https://res.cloudinary.com/e8ovtitt/image/upload/v1796702292/f6e0872a-7b30-4e3c-835d-0e908a09093e_mtg8bk.png';

const FOUNDER_AVATAR_URL =
  'https://res.cloudinary.com/e8ovtitt/image/upload/v1794837229/proffesonal_image_okaxsd.jpg';

const sidebarNav = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Labs', to: '/labs', icon: FlaskConical },
  { label: 'Innovations', to: '/solutions', icon: Lightbulb },
  { label: 'Tech Stack', to: '/tech-stack', icon: Cpu },
  { label: 'Achievements', to: '/achievements', icon: Trophy },
  { label: 'Research', to: '/research', icon: Microscope },
  { label: 'Journal', to: '/journal', icon: BookOpen },
  { label: 'Community', to: '/community', icon: Users },
  { label: 'About Lab', to: '/about', icon: Info },
  { label: 'Contact', to: '/contact', icon: Mail },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { data } = usePlatform();
  const settings = data.settings;
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setProfileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/projects?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/projects');
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0A0A0A] border-r border-[#262626]">
      {/* Top Logo */}
      <div className="p-4 border-b border-[#262626]">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={LOGO_URL}
            alt="LUNA DIGITAL LABS Logo"
            className="h-9 w-auto object-contain shrink-0"
          />
          <div className="min-w-0">
            <div className="font-display text-sm font-bold tracking-tight text-[#FFFFFF] truncate">
              LUNA DIGITAL LABS
            </div>
            <div className="font-mono text-[10px] text-[#A1A1AA] truncate">
              Innovate · Build · Explore
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav aria-label="Sidebar Navigation" className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {sidebarNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.to ||
            (item.to !== '/' && location.pathname.startsWith(item.to));

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#FF163D]/15 text-[#FFFFFF] border border-[#FF163D]/50'
                  : 'text-[#A1A1AA] hover:text-[#FFFFFF] hover:bg-[#101010] border border-transparent'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#FF163D]' : 'text-[#FFFFFF]/80'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t border-[#262626] space-y-2.5">
        <div className="p-2.5 rounded-lg bg-[#101010] border border-[#262626]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono text-[#A1A1AA]">Lab Status</span>
            <Activity className="w-3.5 h-3.5 text-[#FF163D]" />
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF163D]" />
            <span className="font-mono text-xs font-semibold text-[#FFFFFF]">
              Operational
            </span>
          </div>
        </div>

        <Link
          to="/labs"
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#FF163D] hover:bg-[#D90429] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Explore Luna AI</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <div className="pt-1 text-[10px] font-mono text-[#A1A1AA] text-center leading-relaxed">
          <div>© {new Date().getFullYear()} LUNA DIGITAL LABS</div>
          <div>Built by Abiram</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 fixed inset-y-0 left-0 z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile / Tablet Slide-out Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-[#050505]/95 backdrop-blur-md border-b border-[#262626] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] hover:border-[#FF163D]"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, technologies, experiments..."
                className="w-full pl-10 pr-16 py-2 text-xs rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF163D]"
              />
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-[#A1A1AA] bg-[#050505] border border-[#262626] rounded">
                Ctrl + K
              </kbd>
            </form>
          </div>

          {/* Right: Functional Founder Profile Avatar & Digital Identity Card */}
          <div className="relative shrink-0" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="relative flex items-center gap-2.5 p-1 pr-2 rounded-full bg-[#101010] border border-[#262626] hover:border-[#FF163D] transition-colors"
              aria-label="Open Founder Profile"
            >
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#262626]">
                <img
                  src={FOUNDER_AVATAR_URL}
                  alt="Abiram Sureshbabu"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <span className="hidden sm:inline text-xs font-medium text-[#FFFFFF]">
                {settings?.founderName || 'Abiram Sureshbabu'}
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#FF163D] ring-2 ring-[#050505]"
                title="Online"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#101010] border border-[#262626] shadow-2xl p-5 z-50 space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={FOUNDER_AVATAR_URL}
                    alt="Abiram Sureshbabu"
                    className="w-12 h-12 rounded-full object-cover object-top border border-[#262626]"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-[#FFFFFF] truncate">
                      {settings?.founderName || 'Abiram Sureshbabu'}
                    </div>
                    <div className="font-mono text-[11px] text-[#FF163D] truncate">
                      {settings?.founderRole || 'Founder & Developer'}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {settings?.founderHeadline ||
                    'Building software products, applied AI systems, and experimental technology at LUNA DIGITAL LABS.'}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-[#262626] text-xs">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span>Email</span>
                    <a
                      href="mailto:abiramsureshbabu@gmail.com"
                      className="text-[#FFFFFF] hover:text-[#FF163D] truncate max-w-[180px]"
                    >
                      abiramsureshbabu@gmail.com
                    </a>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span>Portfolio</span>
                    <a
                      href={settings?.portfolioUrl || 'https://abiramsureshbabu-portfolio.cv/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#FFFFFF] hover:text-[#FF163D]"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {settings?.linkedinUrl && (
                    <div className="flex items-center justify-between text-[#A1A1AA]">
                      <span>LinkedIn</span>
                      <a
                        href={settings.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#FFFFFF] hover:text-[#FF163D]"
                      >
                        <span>Connect</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>

                <Link
                  to="/contact"
                  onClick={() => setProfileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#FF163D] hover:bg-[#D90429] transition-colors"
                >
                  <span>Contact Me</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
