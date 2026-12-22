import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  FlaskConical,
  Briefcase,
  Code2,
  Lightbulb,
  Award,
  BookOpen,
  Mail,
  Settings,
  UserCheck,
  LogOut,
  Trash2,
  Edit3,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  StorageBucketName,
  uploadToSupabaseStorage,
  deleteFromSupabaseStorage,
} from '../lib/supabase';
import { PublicationStatus } from '../types/platform';
import { generateSlug } from '../utils/platformLogic';
import { SeoHead } from '../components/SeoHead';

type AdminModuleKey =
  | 'overview'
  | 'projects'
  | 'labs'
  | 'solutions'
  | 'opensource'
  | 'research'
  | 'achievements'
  | 'journal'
  | 'enquiries'
  | 'settings'
  | 'profile';

interface ConfirmDialogState {
  title: string;
  message: string;
  onConfirm: () => Promise<void>;
}

const PUB_STATUSES: PublicationStatus[] = ['PUBLISHED', 'DRAFT', 'ARCHIVED'];

function initialProjectForm() {
  return {
    name: '',
    slug: '',
    shortDescription: '',
    fullDescription: '',
    category: 'AI',
    technologiesText: '',
    status: 'Active Development',
    featured: false,
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
    needsReview: false,
    thumbnailUrl: '',
    coverImage: '',
    liveDemoUrl: '',
    githubUrl: '',
    videoDemoUrl: '',
    introduction: '',
    problemStatement: '',
    proposedSolution: '',
    keyFeaturesText: '',
    architecture: '',
    developmentJourney: '',
    challenges: '',
    futureRoadmap: '',
    screenshotsList: [] as string[],
  };
}

export function AdminDashboardPage() {
  const {
    user,
    authLoading,
    getIdToken,
    updateAdminPassword,
    logoutAdmin,
    refreshPublicData,
  } = usePlatform();
  const navigate = useNavigate();

  const [activeModule, setActiveModule] = useState<AdminModuleKey>('overview');
  const [adminData, setAdminData] = useState<any>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(true);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Module 02: Project Form State (All 18+ fields + multi-screenshots)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState(initialProjectForm());

  // Module 03: Lab Division & Experiment State
  const [editingLabId, setEditingLabId] = useState<string | null>(null);
  const [labForm, setLabForm] = useState({
    code: '',
    name: '',
    slug: '',
    tagline: '',
    description: '',
    technologiesText: '',
    researchUpdatesText: '',
    projectSlugsText: '',
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
  });

  const [editingExperimentId, setEditingExperimentId] = useState<string | null>(null);
  const [experimentForm, setExperimentForm] = useState({
    title: '',
    code: '',
    divisionName: 'AI LAB',
    summary: '',
    status: 'ACTIVE EXPERIMENT',
    includeProgress: false,
    progress: 0,
    technologiesText: '',
    repositoryUrl: '',
    publicationStatus: 'PUBLISHED' as PublicationStatus,
  });

  // Module 04: Solution State
  const [editingSolutionId, setEditingSolutionId] = useState<string | null>(null);
  const [solutionForm, setSolutionForm] = useState({
    industry: 'Healthcare',
    title: '',
    problem: '',
    solution: '',
    technologiesText: '',
    benefitsText: '',
    relatedProjectsText: '',
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
  });

  // Module 05: Open Source State
  const [editingRepoId, setEditingRepoId] = useState<string | null>(null);
  const [repoForm, setRepoForm] = useState({
    name: '',
    fullName: '',
    description: '',
    htmlUrl: '',
    language: 'TypeScript',
    topicsText: '',
    featured: true,
    initiativeCategory: 'Core Engineering',
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
  });

  // Module 06: Research Vault State
  const [editingResearchId, setEditingResearchId] = useState<string | null>(null);
  const [researchForm, setResearchForm] = useState({
    title: '',
    category: 'Research Projects',
    description: '',
    problem: '',
    proposedApproach: '',
    technologiesText: '',
    status: 'RESEARCH',
    futurePossibilities: '',
    documentationNotes: '',
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
  });

  // Module 07: Achievement State
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(null);
  const [achievementForm, setAchievementForm] = useState({
    title: '',
    organisation: '',
    category: 'Certifications',
    dateLabel: '',
    description: '',
    certificateImageUrl: '',
    verificationUrl: '',
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
    needsReview: false,
  });

  // Module 08: Journal Article State
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'AI Development',
    coverImage: '',
    readingTimeMinutes: 5,
    featured: false,
    publicationStatus: 'PUBLISHED' as PublicationStatus,
    displayOrder: 0,
  });

  // Module 10: Site Settings State
  const [settingsForm, setSettingsForm] = useState({
    brandName: 'LUNA DIGITAL LABS',
    tagline: 'Ideas. Experiments. Products. Impact.',
    positioning: 'Independent Technology & Innovation Studio',
    heroQuote: '',
    heroSupportingText: '',
    heroImageUrl: '',
    studioPhilosophyTitle: '',
    studioPhilosophyBody: '',
    aboutVision: '',
    aboutMission: '',
    founderName: 'Abiram Sureshbabu',
    founderRole: 'Founder & Developer — LUNA DIGITAL LABS',
    founderHeadline: 'Aspiring AI Engineer & Full-Stack Developer',
    academicDegree: '',
    academicInstitution: '',
    academicPeriod: '',
    academicScore: '',
    githubUrl: '',
    linkedinUrl: 'https://www.linkedin.com/in/abiram-sureshbabu/',
    portfolioUrl: 'https://abiramsureshbabu-portfolio.cv/',
    hashnodeUrl: 'https://aianalyticsbyabiram.hashnode.dev/',
    seoTitle: '',
    seoDescription: '',
  });

  // Module 11: Admin Profile & Password Form State
  const [profileForm, setProfileForm] = useState({
    displayName: 'Abiram Sureshbabu',
    designation: 'Founder & Developer — LUNA DIGITAL LABS',
    avatarUrl: '',
    bio: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/admin/login', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const authedFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required');
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Request failed');
      }
      return json;
    },
    [getIdToken]
  );

  const loadAdminOverview = useCallback(async () => {
    if (!user) return;
    setLoadingAdmin(true);
    try {
      const json = await authedFetch('/api/admin/overview');
      setAdminData(json);
      if (json.settings) {
        setSettingsForm({
          brandName: json.settings.brandName || 'LUNA DIGITAL LABS',
          tagline: json.settings.tagline || '',
          positioning: json.settings.positioning || '',
          heroQuote: json.settings.heroQuote || '',
          heroSupportingText: json.settings.heroSupportingText || '',
          heroImageUrl: json.settings.heroImageUrl || '',
          studioPhilosophyTitle: json.settings.studioPhilosophyTitle || '',
          studioPhilosophyBody: json.settings.studioPhilosophyBody || '',
          aboutVision: json.settings.aboutVision || '',
          aboutMission: json.settings.aboutMission || '',
          founderName: json.settings.founderName || 'Abiram Sureshbabu',
          founderRole: json.settings.founderRole || '',
          founderHeadline: json.settings.founderHeadline || '',
          academicDegree: json.settings.academicDegree || '',
          academicInstitution: json.settings.academicInstitution || '',
          academicPeriod: json.settings.academicPeriod || '',
          academicScore: json.settings.academicScore || '',
          githubUrl: json.settings.githubUrl || '',
          linkedinUrl: json.settings.linkedinUrl || '',
          portfolioUrl: json.settings.portfolioUrl || '',
          hashnodeUrl: json.settings.hashnodeUrl || '',
          seoTitle: json.settings.seoTitle || '',
          seoDescription: json.settings.seoDescription || '',
        });
      }
      if (json.currentUserProfile) {
        setProfileForm({
          displayName: json.currentUserProfile.displayName || 'Abiram Sureshbabu',
          designation:
            json.currentUserProfile.designation || 'Founder & Developer — LUNA DIGITAL LABS',
          avatarUrl: json.currentUserProfile.avatarUrl || '',
          bio: json.currentUserProfile.bio || '',
        });
      }
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        message: err.message || 'Failed to load admin overview.',
      });
    } finally {
      setLoadingAdmin(false);
    }
  }, [user, authedFetch]);

  useEffect(() => {
    if (user) {
      loadAdminOverview();
    }
  }, [user, loadAdminOverview]);

  const notifySuccess = async (message: string) => {
    setStatusBanner({ type: 'success', message });
    await loadAdminOverview();
    await refreshPublicData();
  };

  const requestDeleteConfirmation = (
    title: string,
    message: string,
    onConfirm: () => Promise<void>
  ) => {
    setConfirmDialog({ title, message, onConfirm });
  };

  // Supabase Storage Bucket Upload & Delete Helpers
  const handleBucketFileUpload = async (
    bucket: StorageBucketName,
    file: File,
    onSuccessUrl: (publicUrl: string) => void
  ) => {
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required');
      const uploaded = await uploadToSupabaseStorage(bucket, file, token);
      onSuccessUrl(uploaded.publicUrl);
      setStatusBanner({
        type: 'success',
        message: `Uploaded ${file.name} to bucket "${bucket}".`,
      });
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        message: err.message || 'Storage upload failed.',
      });
    }
  };

  const handleBucketFileDelete = async (
    bucket: StorageBucketName,
    assetUrl: string,
    onCleared: () => void
  ) => {
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required');
      await deleteFromSupabaseStorage(bucket, assetUrl, token);
      onCleared();
      setStatusBanner({
        type: 'success',
        message: `Deleted asset from bucket "${bucket}".`,
      });
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        message: err.message || 'Storage delete failed.',
      });
    }
  };

  // Module 02 Handlers
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: projectForm.name,
        slug: projectForm.slug || generateSlug(projectForm.name),
        shortDescription: projectForm.shortDescription,
        fullDescription: projectForm.fullDescription || null,
        category: projectForm.category,
        technologies: projectForm.technologiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        status: projectForm.status,
        featured: projectForm.featured,
        publicationStatus: projectForm.publicationStatus,
        published: projectForm.publicationStatus === 'PUBLISHED',
        displayOrder: Number(projectForm.displayOrder) || 0,
        needsReview: projectForm.needsReview,
        thumbnailUrl: projectForm.thumbnailUrl || projectForm.coverImage || null,
        coverImage: projectForm.thumbnailUrl || projectForm.coverImage || null,
        liveDemoUrl: projectForm.liveDemoUrl || null,
        githubUrl: projectForm.githubUrl || null,
        videoDemoUrl: projectForm.videoDemoUrl || null,
        introduction: projectForm.introduction || null,
        problemStatement: projectForm.problemStatement || null,
        proposedSolution: projectForm.proposedSolution || null,
        keyFeatures: projectForm.keyFeaturesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        architecture: projectForm.architecture || null,
        developmentJourney: projectForm.developmentJourney || null,
        challenges: projectForm.challenges || null,
        futureRoadmap: projectForm.futureRoadmap || null,
        screenshots: projectForm.screenshotsList.filter(Boolean),
      };

      if (editingProjectId) {
        await authedFetch(`/api/admin/projects/${editingProjectId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setEditingProjectId(null);
        setProjectForm(initialProjectForm());
        await notifySuccess(`Updated project "${payload.name}".`);
      } else {
        await authedFetch('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setProjectForm(initialProjectForm());
        await notifySuccess(`Created project "${payload.name}".`);
      }
    } catch (err: any) {
      setStatusBanner({ type: 'error', message: err.message });
    }
  };

  const startEditProject = (proj: any) => {
    setEditingProjectId(proj.id);
    const shots = (adminData?.projectImages || [])
      .filter((img: any) => img.projectId === proj.id)
      .map((img: any) => img.imageUrl);

    setProjectForm({
      name: proj.name || '',
      slug: proj.slug || '',
      shortDescription: proj.shortDescription || '',
      fullDescription: proj.fullDescription || '',
      category: proj.category || 'AI',
      technologiesText: (proj.technologies || []).join(', '),
      status: proj.status || '',
      featured: Boolean(proj.featured),
      publicationStatus: (proj.publicationStatus || (proj.published ? 'PUBLISHED' : 'DRAFT')) as PublicationStatus,
      displayOrder: Number(proj.displayOrder) || 0,
      needsReview: Boolean(proj.needsReview),
      thumbnailUrl: proj.thumbnailUrl || proj.coverImage || '',
      coverImage: proj.coverImage || proj.thumbnailUrl || '',
      liveDemoUrl: proj.liveDemoUrl || '',
      githubUrl: proj.githubUrl || '',
      videoDemoUrl: proj.videoDemoUrl || '',
      introduction: proj.introduction || '',
      problemStatement: proj.problemStatement || '',
      proposedSolution: proj.proposedSolution || '',
      keyFeaturesText: (proj.keyFeatures || []).join('\n'),
      architecture: proj.architecture || '',
      developmentJourney: proj.developmentJourney || '',
      challenges: proj.challenges || '',
      futureRoadmap: proj.futureRoadmap || '',
      screenshotsList: shots,
    });
  };

  // Module 08 Handlers
  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...articleForm,
        slug: articleForm.slug || generateSlug(articleForm.title),
        published: articleForm.publicationStatus === 'PUBLISHED',
      };
      if (editingArticleId) {
        await authedFetch(`/api/admin/articles/${editingArticleId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setEditingArticleId(null);
        await notifySuccess(`Updated journal article "${payload.title}".`);
      } else {
        await authedFetch('/api/admin/articles', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        await notifySuccess(`Created journal article "${payload.title}".`);
      }
      setArticleForm({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        category: 'AI Development',
        coverImage: '',
        readingTimeMinutes: 5,
        featured: false,
        publicationStatus: 'PUBLISHED',
        displayOrder: 0,
      });
    } catch (err: any) {
      setStatusBanner({ type: 'error', message: err.message });
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#FFFFFF] flex items-center justify-center">
        <div className="font-mono text-xs text-[#FFFFFF]">
          VERIFYING ADMINISTRATOR SESSION...
        </div>
      </div>
    );
  }

  const sidebarItems: { key: AdminModuleKey; label: string; icon: any }[] = [
    { key: 'overview', label: '01. Dashboard Overview', icon: LayoutDashboard },
    { key: 'projects', label: '02. Project Management', icon: FolderKanban },
    { key: 'labs', label: '03. Innovation Labs', icon: FlaskConical },
    { key: 'solutions', label: '04. Solutions', icon: Briefcase },
    { key: 'opensource', label: '05. Open Source', icon: Code2 },
    { key: 'research', label: '06. Research Vault', icon: Lightbulb },
    { key: 'achievements', label: '07. Achievements', icon: Award },
    { key: 'journal', label: '08. Journal Articles', icon: BookOpen },
    { key: 'enquiries', label: '09. Enquiries', icon: Mail },
    { key: 'settings', label: '10. Website Settings', icon: Settings },
    { key: 'profile', label: '11. Admin Profile', icon: UserCheck },
  ];

  const metrics = adminData?.metrics || {
    totalProjects: 0,
    publishedProjects: 0,
    activeExperiments: 0,
    totalArticles: 0,
    totalAchievements: 0,
    newEnquiries: 0,
    needsReviewCount: 0,
  };

  const flaggedProjects = (adminData?.projects || []).filter((p: any) => p.needsReview);
  const flaggedExperiments = (adminData?.experiments || []).filter((e: any) => e.needsReview);
  const flaggedAchievements = (adminData?.achievements || []).filter((a: any) => a.needsReview);

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF] flex flex-col lg:flex-row">
      <SeoHead
        title="Admin Command Center — LUNA DIGITAL LABS"
        description="LUNA DIGITAL LABS database-driven administration interface."
        path="/admin"
      />

      {/* Delete Confirmation Modal */}
      {confirmDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#050505] border border-[#262626] p-6 space-y-5 shadow-2xl">
            <div className="space-y-2">
              <h2
                id="confirm-dialog-title"
                className="font-display text-lg font-bold text-[#FFFFFF]"
              >
                {confirmDialog.title}
              </h2>
              <p className="text-xs text-[#FFFFFF] leading-relaxed">
                {confirmDialog.message}
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl bg-[#050505] border border-[#262626] text-xs font-medium text-[#FFFFFF] hover:border-white/30"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmDialog.onConfirm();
                    setConfirmDialog(null);
                  } catch (err: any) {
                    setStatusBanner({ type: 'error', message: err.message });
                  } finally {
                    setConfirmBusy(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-red-500 text-[#FFFFFF] text-xs font-semibold hover:bg-red-600 disabled:opacity-50"
              >
                {confirmBusy ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Sidebar */}
      <aside className="w-full lg:w-72 bg-[#050505] border-b lg:border-b-0 lg:border-r border-[#262626] shrink-0 flex flex-col justify-between p-5">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[11px] text-[#FFFFFF]">
                LUNA DIGITAL LABS STUDIO
              </div>
              <div className="font-display text-lg font-bold text-[#FFFFFF]">
                Admin Dashboard
              </div>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-mono text-[#FFFFFF] hover:text-[#FFFFFF]"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <nav
            aria-label="Admin Modules"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0"
          >
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveModule(item.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#FFFFFF] text-[#050505] font-semibold'
                      : 'text-[#FFFFFF] hover:text-[#FFFFFF] hover:bg-[#050505]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-[#262626] flex items-center justify-between gap-2">
          <div className="truncate">
            <div className="text-xs font-semibold text-[#FFFFFF] truncate">
              {user.displayName || 'Abiram Sureshbabu'}
            </div>
            <div className="font-mono text-[11px] text-[#FFFFFF] truncate">
              {user.email}
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logoutAdmin();
              navigate('/admin/login');
            }}
            aria-label="Sign out of Admin Dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#050505] border border-[#262626] text-xs text-[#FFFFFF] hover:border-red-400 hover:text-red-300 transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 p-6 sm:p-10 space-y-8 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#262626]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
              {sidebarItems.find((i) => i.key === activeModule)?.label}
            </h1>
            <p className="text-xs text-[#FFFFFF] mt-1">
              Connected to PostgreSQL · Live DRAFT / PUBLISHED / ARCHIVED workflow enabled
            </p>
          </div>
          <button
            type="button"
            onClick={loadAdminOverview}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#050505] border border-[#262626] text-xs font-mono text-[#FFFFFF] hover:border-[#FFFFFF]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Database</span>
          </button>
        </div>

        {statusBanner && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
              statusBanner.type === 'success'
                ? 'bg-[#FFFFFF]/10 border-[#FFFFFF]/40 text-[#FFFFFF]'
                : 'bg-red-500/10 border-red-500/40 text-red-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="font-mono text-xs underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {loadingAdmin && !adminData ? (
          <div className="p-12 rounded-2xl bg-[#050505] border border-[#262626] text-center font-mono text-xs text-[#FFFFFF]">
            LOADING POSTGRESQL STUDIO RECORDS...
          </div>
        ) : (
          <>
            {/* MODULE 01: DASHBOARD OVERVIEW */}
            {activeModule === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626]">
                    <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums">
                      {metrics.totalProjects}
                    </div>
                    <div className="text-xs text-[#FFFFFF] mt-1">Total Projects</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626]">
                    <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums">
                      {metrics.publishedProjects}
                    </div>
                    <div className="text-xs text-[#FFFFFF] mt-1">Published Projects</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626]">
                    <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums">
                      {metrics.activeExperiments}
                    </div>
                    <div className="text-xs text-[#FFFFFF] mt-1">Published Experiments</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626]">
                    <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums">
                      {metrics.totalArticles}
                    </div>
                    <div className="text-xs text-[#FFFFFF] mt-1">Journal Articles</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626]">
                    <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums">
                      {metrics.totalAchievements}
                    </div>
                    <div className="text-xs text-[#FFFFFF] mt-1">Achievements</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#050505] border border-[#262626]">
                    <div className="font-mono text-2xl font-bold text-[#FFFFFF] tabular-nums">
                      {metrics.newEnquiries}
                    </div>
                    <div className="text-xs text-[#FFFFFF] mt-1">New Enquiries</div>
                  </div>
                </div>

                {metrics.needsReviewCount > 0 && (
                  <div className="p-6 rounded-2xl bg-[#050505] border border-amber-400/30 space-y-3">
                    <div className="font-mono text-xs text-amber-300">
                      OWNER REVIEW QUEUE ({metrics.needsReviewCount} FLAGGED RECORDS)
                    </div>
                    <p className="text-xs text-[#FFFFFF]">
                      Existing database records flagged for verification (such as editable placeholder details or unverified entries) can be reviewed, updated, or unpublished below.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {flaggedProjects.map((p: any) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            startEditProject(p);
                            setActiveModule('projects');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#050505] border border-amber-400/30 text-xs text-[#FFFFFF] hover:border-[#FFFFFF]"
                        >
                          Project: {p.name}
                        </button>
                      ))}
                      {flaggedExperiments.map((e: any) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => setActiveModule('labs')}
                          className="px-3 py-1.5 rounded-lg bg-[#050505] border border-amber-400/30 text-xs text-[#FFFFFF] hover:border-[#FFFFFF]"
                        >
                          Experiment: {e.title}
                        </button>
                      ))}
                      {flaggedAchievements.map((a: any) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setActiveModule('achievements')}
                          className="px-3 py-1.5 rounded-lg bg-[#050505] border border-amber-400/30 text-xs text-[#FFFFFF] hover:border-[#FFFFFF]"
                        >
                          Achievement: {a.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      Recent Studio Projects
                    </h2>
                    {(adminData?.projects || []).length === 0 ? (
                      <p className="text-xs text-[#FFFFFF]">No projects stored in PostgreSQL yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {(adminData?.projects || []).slice(0, 5).map((p: any) => (
                          <div
                            key={p.id}
                            className="p-3 rounded-xl bg-[#050505] border border-[#262626] flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-semibold text-[#FFFFFF]">{p.name}</span>
                              <span className="text-[#FFFFFF]">
                                {' '}
                                · {p.category} · {p.publicationStatus}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                startEditProject(p);
                                setActiveModule('projects');
                              }}
                              className="font-mono text-[#FFFFFF] hover:underline"
                            >
                              Edit Record
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      Latest Incoming Enquiries
                    </h2>
                    {(adminData?.enquiries || []).length === 0 ? (
                      <p className="text-xs text-[#FFFFFF]">
                        No incoming enquiries yet. Submissions from /about appear here in real time.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {(adminData?.enquiries || []).slice(0, 4).map((enq: any) => (
                          <div
                            key={enq.id}
                            className="p-3 rounded-xl bg-[#050505] border border-[#262626] flex items-center justify-between text-xs"
                          >
                            <div className="truncate pr-3">
                              <span className="font-semibold text-[#FFFFFF]">{enq.name}</span>
                              <span className="text-[#FFFFFF]"> — {enq.subject}</span>
                            </div>
                            <span className="font-mono text-[#FFFFFF] shrink-0">
                              {enq.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* MODULE 02: PROJECT MANAGEMENT (ALL 18 FIELDS + SCREENSHOTS + WORKFLOW) */}
            {activeModule === 'projects' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleSaveProject}
                  className="lg:col-span-6 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {editingProjectId ? 'Edit Project Record' : 'Create New Project'}
                    </h2>
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjectId(null);
                          setProjectForm(initialProjectForm());
                        }}
                        className="text-xs font-mono text-[#FFFFFF] hover:text-[#FFFFFF]"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        1. PROJECT NAME *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectForm.name}
                        onChange={(e) => {
                          const nextName = e.target.value;
                          setProjectForm((prev) => ({
                            ...prev,
                            name: nextName,
                            slug: editingProjectId ? prev.slug : generateSlug(nextName),
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        2. SLUG *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectForm.slug}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, slug: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      3. SHORT DESCRIPTION *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={projectForm.shortDescription}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, shortDescription: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      4. FULL DESCRIPTION
                    </label>
                    <textarea
                      rows={3}
                      value={projectForm.fullDescription}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, fullDescription: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        5. CATEGORY *
                      </label>
                      <select
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, category: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      >
                        <option value="AI">AI</option>
                        <option value="Full Stack">Full Stack</option>
                        <option value="Web">Web</option>
                        <option value="Mobile">Mobile</option>
                        <option value="Automation">Automation</option>
                        <option value="Research">Research</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        15. DEV STATUS
                      </label>
                      <input
                        type="text"
                        value={projectForm.status}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, status: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        17. PUBLICATION STATUS
                      </label>
                      <select
                        value={projectForm.publicationStatus}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            publicationStatus: e.target.value as PublicationStatus,
                          })
                        }
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      >
                        {PUB_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        8. TECHNOLOGIES (COMMA-SEPARATED)
                      </label>
                      <input
                        type="text"
                        value={projectForm.technologiesText}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            technologiesText: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        18. DISPLAY ORDER
                      </label>
                      <input
                        type="number"
                        value={projectForm.displayOrder}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            displayOrder: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  {/* 6. Thumbnail Upload & Preview */}
                  <div className="p-3.5 rounded-xl bg-[#050505] border border-[#262626] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#FFFFFF]">
                        6. PROJECT THUMBNAIL (project-assets)
                      </span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050505] border border-[#262626] text-xs cursor-pointer hover:border-[#FFFFFF]">
                        <Upload className="w-3.5 h-3.5 text-[#FFFFFF]" />
                        <span>Upload Thumbnail</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleBucketFileUpload('project-assets', f, (url) =>
                                setProjectForm((prev) => ({
                                  ...prev,
                                  thumbnailUrl: url,
                                  coverImage: url,
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Thumbnail URL"
                      value={projectForm.thumbnailUrl}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          thumbnailUrl: e.target.value,
                          coverImage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    {projectForm.thumbnailUrl && (
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#262626]">
                        <img
                          src={projectForm.thumbnailUrl}
                          alt="Thumbnail Preview"
                          referrerPolicy="no-referrer"
                          className="w-16 h-10 rounded-lg object-cover border border-[#262626]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleBucketFileDelete(
                              'project-assets',
                              projectForm.thumbnailUrl,
                              () =>
                                setProjectForm((prev) => ({
                                  ...prev,
                                  thumbnailUrl: '',
                                  coverImage: '',
                                }))
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-mono text-red-400 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 7. Multi-Screenshots Upload & Management */}
                  <div className="p-3.5 rounded-xl bg-[#050505] border border-[#262626] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#FFFFFF]">
                        7. PROJECT SCREENSHOTS ({projectForm.screenshotsList.length})
                      </span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050505] border border-[#262626] text-xs cursor-pointer hover:border-[#FFFFFF]">
                        <Upload className="w-3.5 h-3.5 text-[#FFFFFF]" />
                        <span>Add Screenshot</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleBucketFileUpload('project-assets', f, (url) =>
                                setProjectForm((prev) => ({
                                  ...prev,
                                  screenshotsList: [...prev.screenshotsList, url],
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    {projectForm.screenshotsList.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {projectForm.screenshotsList.map((shotUrl, idx) => (
                          <div
                            key={`${shotUrl}-${idx}`}
                            className="relative group rounded-lg overflow-hidden border border-[#262626] w-20 h-14 bg-[#050505]"
                          >
                            <img
                              src={shotUrl}
                              alt={`Screenshot ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProjectForm((prev) => ({
                                  ...prev,
                                  screenshotsList: prev.screenshotsList.filter((_, i) => i !== idx),
                                }))
                              }
                              aria-label="Remove screenshot"
                              className="absolute top-1 right-1 p-1 rounded bg-black/80 text-red-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        9. PROBLEM STATEMENT
                      </label>
                      <textarea
                        rows={2}
                        value={projectForm.problemStatement}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            problemStatement: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        10. PROPOSED SOLUTION
                      </label>
                      <textarea
                        rows={2}
                        value={projectForm.proposedSolution}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            proposedSolution: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      11. KEY FEATURES (ONE PER LINE)
                    </label>
                    <textarea
                      rows={2}
                      value={projectForm.keyFeaturesText}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, keyFeaturesText: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        12. GITHUB URL
                      </label>
                      <input
                        type="url"
                        value={projectForm.githubUrl}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, githubUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        13. LIVE DEMO URL
                      </label>
                      <input
                        type="url"
                        value={projectForm.liveDemoUrl}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, liveDemoUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                        14. VIDEO URL
                      </label>
                      <input
                        type="url"
                        value={projectForm.videoDemoUrl}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, videoDemoUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-2">
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={projectForm.featured}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, featured: e.target.checked })
                        }
                      />
                      <span>16. Featured Status</span>
                    </label>
                    {editingProjectId && (
                      <label className="inline-flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={projectForm.needsReview}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, needsReview: e.target.checked })
                          }
                        />
                        <span>Needs Owner Review</span>
                      </label>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    {editingProjectId ? 'Save Project Updates' : 'Create Project Record'}
                  </button>
                </form>

                {/* Existing Projects List */}
                <div className="lg:col-span-6 space-y-3">
                  {(adminData?.projects || []).length === 0 ? (
                    <div className="p-8 rounded-2xl bg-[#050505] border border-[#262626] text-center text-xs text-[#FFFFFF]">
                      No projects in PostgreSQL. Create a project using the form.
                    </div>
                  ) : (
                    (adminData?.projects || []).map((proj: any) => (
                      <div
                        key={proj.id}
                        className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                            <span className="text-[#FFFFFF]">{proj.category}</span>
                            <span>·</span>
                            <span className="text-[#FFFFFF]">{proj.status}</span>
                            <span>·</span>
                            <span
                              className={
                                proj.publicationStatus === 'PUBLISHED'
                                  ? 'text-[#FFFFFF]'
                                  : 'text-amber-300'
                              }
                            >
                              {proj.publicationStatus}
                            </span>
                            {proj.needsReview && (
                              <span className="text-amber-400">· REVIEW</span>
                            )}
                          </div>
                          <div className="font-display text-base font-bold text-[#FFFFFF]">
                            {proj.name}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProject(proj)}
                            aria-label={`Edit ${proj.name}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF] hover:border-[#FFFFFF]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDeleteConfirmation(
                                'Delete Project',
                                `Are you sure you want to permanently delete "${proj.name}" and its attached screenshots from PostgreSQL?`,
                                async () => {
                                  await authedFetch(`/api/admin/projects/${proj.id}`, {
                                    method: 'DELETE',
                                  });
                                  await notifySuccess(`Deleted project "${proj.name}".`);
                                }
                              )
                            }
                            aria-label={`Delete ${proj.name}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400 hover:border-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* MODULE 03: INNOVATION LABS & EXPERIMENTS */}
            {activeModule === 'labs' && (
              <div className="space-y-10">
                {/* Lab Divisions CRUD */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-[#262626]">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const payload = {
                          code: labForm.code,
                          name: labForm.name,
                          slug: labForm.slug || generateSlug(labForm.name),
                          tagline: labForm.tagline,
                          description: labForm.description,
                          technologies: labForm.technologiesText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          researchUpdates: labForm.researchUpdatesText
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          projectSlugs: labForm.projectSlugsText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          publicationStatus: labForm.publicationStatus,
                          displayOrder: Number(labForm.displayOrder) || 0,
                        };
                        if (editingLabId) {
                          await authedFetch(`/api/admin/labs/${editingLabId}`, {
                            method: 'PUT',
                            body: JSON.stringify(payload),
                          });
                          setEditingLabId(null);
                          await notifySuccess(`Updated lab division "${payload.name}".`);
                        } else {
                          await authedFetch('/api/admin/labs', {
                            method: 'POST',
                            body: JSON.stringify(payload),
                          });
                          await notifySuccess(`Created lab division "${payload.name}".`);
                        }
                        setLabForm({
                          code: '',
                          name: '',
                          slug: '',
                          tagline: '',
                          description: '',
                          technologiesText: '',
                          researchUpdatesText: '',
                          projectSlugsText: '',
                          publicationStatus: 'PUBLISHED',
                          displayOrder: 0,
                        });
                      } catch (err: any) {
                        setStatusBanner({ type: 'error', message: err.message });
                      }
                    }}
                    className="lg:col-span-5 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                        {editingLabId ? 'Edit Lab Division' : 'Add Lab Division'}
                      </h2>
                      {editingLabId && (
                        <button
                          type="button"
                          onClick={() => setEditingLabId(null)}
                          className="text-xs font-mono text-[#FFFFFF]"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Code (e.g. 01)"
                        value={labForm.code}
                        onChange={(e) => setLabForm({ ...labForm, code: e.target.value })}
                        className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                      <select
                        value={labForm.publicationStatus}
                        onChange={(e) =>
                          setLabForm({
                            ...labForm,
                            publicationStatus: e.target.value as PublicationStatus,
                          })
                        }
                        className="px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      >
                        {PUB_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Division Name"
                      value={labForm.name}
                      onChange={(e) => setLabForm({ ...labForm, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Tagline"
                      value={labForm.tagline}
                      onChange={(e) => setLabForm({ ...labForm, tagline: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Description"
                      value={labForm.description}
                      onChange={(e) =>
                        setLabForm({ ...labForm, description: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <input
                      type="text"
                      placeholder="Technologies (comma-separated)"
                      value={labForm.technologiesText}
                      onChange={(e) =>
                        setLabForm({ ...labForm, technologiesText: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                    >
                      {editingLabId ? 'Update Division' : 'Create Division'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {(adminData?.labDivisions || []).map((lab: any) => (
                      <div
                        key={lab.id}
                        className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-mono text-xs text-[#FFFFFF]">
                            DIVISION {lab.code} · {lab.publicationStatus}
                          </div>
                          <div className="font-display text-sm font-bold text-[#FFFFFF]">
                            {lab.name}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLabId(lab.id);
                              setLabForm({
                                code: lab.code || '',
                                name: lab.name || '',
                                slug: lab.slug || '',
                                tagline: lab.tagline || '',
                                description: lab.description || '',
                                technologiesText: (lab.technologies || []).join(', '),
                                researchUpdatesText: (lab.researchUpdates || []).join('\n'),
                                projectSlugsText: (lab.projectSlugs || []).join(', '),
                                publicationStatus: lab.publicationStatus || 'PUBLISHED',
                                displayOrder: Number(lab.displayOrder) || 0,
                              });
                            }}
                            aria-label={`Edit ${lab.name}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDeleteConfirmation(
                                'Delete Lab Division',
                                `Delete "${lab.name}"?`,
                                async () => {
                                  await authedFetch(`/api/admin/labs/${lab.id}`, {
                                    method: 'DELETE',
                                  });
                                  await notifySuccess(`Deleted division "${lab.name}".`);
                                }
                              )
                            }
                            aria-label={`Delete ${lab.name}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Experiments CRUD */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const payload = {
                          title: experimentForm.title,
                          code: experimentForm.code,
                          divisionName: experimentForm.divisionName,
                          summary: experimentForm.summary,
                          status: experimentForm.status,
                          progress: experimentForm.includeProgress
                            ? Number(experimentForm.progress)
                            : null,
                          technologies: experimentForm.technologiesText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          repositoryUrl: experimentForm.repositoryUrl || null,
                          publicationStatus: experimentForm.publicationStatus,
                        };
                        if (editingExperimentId) {
                          await authedFetch(`/api/admin/experiments/${editingExperimentId}`, {
                            method: 'PUT',
                            body: JSON.stringify(payload),
                          });
                          setEditingExperimentId(null);
                          await notifySuccess(`Updated experiment ${payload.code}.`);
                        } else {
                          await authedFetch('/api/admin/experiments', {
                            method: 'POST',
                            body: JSON.stringify(payload),
                          });
                          await notifySuccess(`Added experiment ${payload.code}.`);
                        }
                        setExperimentForm({
                          title: '',
                          code: '',
                          divisionName: 'AI LAB',
                          summary: '',
                          status: 'ACTIVE EXPERIMENT',
                          includeProgress: false,
                          progress: 0,
                          technologiesText: '',
                          repositoryUrl: '',
                          publicationStatus: 'PUBLISHED',
                        });
                      } catch (err: any) {
                        setStatusBanner({ type: 'error', message: err.message });
                      }
                    }}
                    className="lg:col-span-5 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                        {editingExperimentId ? 'Edit Experiment' : 'Add Lab Experiment'}
                      </h2>
                      {editingExperimentId && (
                        <button
                          type="button"
                          onClick={() => setEditingExperimentId(null)}
                          className="text-xs font-mono text-[#FFFFFF]"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Code"
                        value={experimentForm.code}
                        onChange={(e) =>
                          setExperimentForm({ ...experimentForm, code: e.target.value })
                        }
                        className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      />
                      <select
                        value={experimentForm.divisionName}
                        onChange={(e) =>
                          setExperimentForm({
                            ...experimentForm,
                            divisionName: e.target.value,
                          })
                        }
                        className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      >
                        {(adminData?.labDivisions || []).map((d: any) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={experimentForm.publicationStatus}
                        onChange={(e) =>
                          setExperimentForm({
                            ...experimentForm,
                            publicationStatus: e.target.value as PublicationStatus,
                          })
                        }
                        className="px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                      >
                        {PUB_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Experiment Title"
                      value={experimentForm.title}
                      onChange={(e) =>
                        setExperimentForm({ ...experimentForm, title: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Technical Summary"
                      value={experimentForm.summary}
                      onChange={(e) =>
                        setExperimentForm({ ...experimentForm, summary: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={experimentForm.includeProgress}
                        onChange={(e) =>
                          setExperimentForm({
                            ...experimentForm,
                            includeProgress: e.target.checked,
                          })
                        }
                      />
                      <span>Include Measured Progress %</span>
                    </label>
                    {experimentForm.includeProgress && (
                      <div>
                        <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                          PROGRESS: {experimentForm.progress}%
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={experimentForm.progress}
                          onChange={(e) =>
                            setExperimentForm({
                              ...experimentForm,
                              progress: Number(e.target.value),
                            })
                          }
                          className="w-full"
                        />
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                    >
                      {editingExperimentId ? 'Update Experiment' : 'Save Experiment'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {(adminData?.experiments || []).map((exp: any) => (
                      <div
                        key={exp.id}
                        className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-mono text-xs text-[#FFFFFF]">
                            {exp.code} · {exp.divisionName} · {exp.publicationStatus}
                            {exp.progress !== null && exp.progress !== undefined
                              ? ` · ${exp.progress}%`
                              : ''}
                          </div>
                          <div className="font-display text-sm font-bold text-[#FFFFFF]">
                            {exp.title}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExperimentId(exp.id);
                              setExperimentForm({
                                title: exp.title || '',
                                code: exp.code || '',
                                divisionName: exp.divisionName || 'AI LAB',
                                summary: exp.summary || '',
                                status: exp.status || 'ACTIVE EXPERIMENT',
                                includeProgress:
                                  exp.progress !== null && exp.progress !== undefined,
                                progress: exp.progress ?? 0,
                                technologiesText: (exp.technologies || []).join(', '),
                                repositoryUrl: exp.repositoryUrl || '',
                                publicationStatus: exp.publicationStatus || 'PUBLISHED',
                              });
                            }}
                            aria-label={`Edit ${exp.title}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDeleteConfirmation(
                                'Delete Experiment',
                                `Delete experiment "${exp.title}"?`,
                                async () => {
                                  await authedFetch(`/api/admin/experiments/${exp.id}`, {
                                    method: 'DELETE',
                                  });
                                  await notifySuccess(`Deleted experiment ${exp.code}.`);
                                }
                              )
                            }
                            aria-label={`Delete ${exp.title}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* MODULE 04: SOLUTIONS MANAGEMENT */}
            {activeModule === 'solutions' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const payload = {
                        ...solutionForm,
                        technologies: solutionForm.technologiesText
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                        benefits: solutionForm.benefitsText
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                        relatedProjects: solutionForm.relatedProjectsText
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      if (editingSolutionId) {
                        await authedFetch(`/api/admin/solutions/${editingSolutionId}`, {
                          method: 'PUT',
                          body: JSON.stringify(payload),
                        });
                        setEditingSolutionId(null);
                        await notifySuccess(`Updated solution "${payload.title}".`);
                      } else {
                        await authedFetch('/api/admin/solutions', {
                          method: 'POST',
                          body: JSON.stringify(payload),
                        });
                        await notifySuccess(`Created industry solution "${payload.title}".`);
                      }
                      setSolutionForm({
                        industry: 'Healthcare',
                        title: '',
                        problem: '',
                        solution: '',
                        technologiesText: '',
                        benefitsText: '',
                        relatedProjectsText: '',
                        publicationStatus: 'PUBLISHED',
                        displayOrder: 0,
                      });
                    } catch (err: any) {
                      setStatusBanner({ type: 'error', message: err.message });
                    }
                  }}
                  className="lg:col-span-5 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {editingSolutionId ? 'Edit Industry Solution' : 'Create Industry Solution'}
                    </h2>
                    {editingSolutionId && (
                      <button
                        type="button"
                        onClick={() => setEditingSolutionId(null)}
                        className="text-xs font-mono text-[#FFFFFF]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Industry (e.g. Healthcare)"
                      value={solutionForm.industry}
                      onChange={(e) =>
                        setSolutionForm({ ...solutionForm, industry: e.target.value })
                      }
                      className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <select
                      value={solutionForm.publicationStatus}
                      onChange={(e) =>
                        setSolutionForm({
                          ...solutionForm,
                          publicationStatus: e.target.value as PublicationStatus,
                        })
                      }
                      className="px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      {PUB_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Solution Title"
                    value={solutionForm.title}
                    onChange={(e) =>
                      setSolutionForm({ ...solutionForm, title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="Industry Problem"
                    value={solutionForm.problem}
                    onChange={(e) =>
                      setSolutionForm({ ...solutionForm, problem: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="Engineered Solution"
                    value={solutionForm.solution}
                    onChange={(e) =>
                      setSolutionForm({ ...solutionForm, solution: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    {editingSolutionId ? 'Save Solution Updates' : 'Add Solution'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {(adminData?.solutions || []).map((sol: any) => (
                    <div
                      key={sol.id}
                      className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-mono text-xs text-[#FFFFFF]">
                          {sol.industry} · {sol.publicationStatus}
                        </div>
                        <div className="font-display text-sm font-bold text-[#FFFFFF]">
                          {sol.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSolutionId(sol.id);
                            setSolutionForm({
                              industry: sol.industry || 'Healthcare',
                              title: sol.title || '',
                              problem: sol.problem || '',
                              solution: sol.solution || '',
                              technologiesText: (sol.technologies || []).join(', '),
                              benefitsText: (sol.benefits || []).join('\n'),
                              relatedProjectsText: (sol.relatedProjects || []).join(', '),
                              publicationStatus: sol.publicationStatus || 'PUBLISHED',
                              displayOrder: Number(sol.displayOrder) || 0,
                            });
                          }}
                          aria-label={`Edit ${sol.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteConfirmation(
                              'Delete Solution',
                              `Delete industry solution "${sol.title}"?`,
                              async () => {
                                await authedFetch(`/api/admin/solutions/${sol.id}`, {
                                  method: 'DELETE',
                                });
                                await notifySuccess(`Deleted solution "${sol.title}".`);
                              }
                            )
                          }
                          aria-label={`Delete ${sol.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODULE 05: OPEN SOURCE MANAGEMENT */}
            {activeModule === 'opensource' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const payload = {
                        ...repoForm,
                        topics: repoForm.topicsText
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      if (editingRepoId) {
                        await authedFetch(`/api/admin/open-source/${editingRepoId}`, {
                          method: 'PUT',
                          body: JSON.stringify(payload),
                        });
                        setEditingRepoId(null);
                        await notifySuccess(`Updated repository "${payload.name}".`);
                      } else {
                        await authedFetch('/api/admin/open-source', {
                          method: 'POST',
                          body: JSON.stringify(payload),
                        });
                        await notifySuccess(`Added repository "${payload.name}".`);
                      }
                      setRepoForm({
                        name: '',
                        fullName: '',
                        description: '',
                        htmlUrl: '',
                        language: 'TypeScript',
                        topicsText: '',
                        featured: true,
                        initiativeCategory: 'Core Engineering',
                        publicationStatus: 'PUBLISHED',
                        displayOrder: 0,
                      });
                    } catch (err: any) {
                      setStatusBanner({ type: 'error', message: err.message });
                    }
                  }}
                  className="lg:col-span-5 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {editingRepoId ? 'Edit Repository' : 'Add Featured Repository'}
                    </h2>
                    {editingRepoId && (
                      <button
                        type="button"
                        onClick={() => setEditingRepoId(null)}
                        className="text-xs font-mono text-[#FFFFFF]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Repository Name"
                      value={repoForm.name}
                      onChange={(e) =>
                        setRepoForm({
                          ...repoForm,
                          name: e.target.value,
                          fullName: editingRepoId ? repoForm.fullName : `abiram795/${e.target.value}`,
                        })
                      }
                      className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <select
                      value={repoForm.publicationStatus}
                      onChange={(e) =>
                        setRepoForm({
                          ...repoForm,
                          publicationStatus: e.target.value as PublicationStatus,
                        })
                      }
                      className="px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      {PUB_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Repository Description"
                    value={repoForm.description}
                    onChange={(e) =>
                      setRepoForm({ ...repoForm, description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <input
                    type="url"
                    required
                    placeholder="GitHub URL"
                    value={repoForm.htmlUrl}
                    onChange={(e) =>
                      setRepoForm({ ...repoForm, htmlUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    {editingRepoId ? 'Save Repository Updates' : 'Add Repository'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {(adminData?.openSourceRepositories || []).map((repo: any) => (
                    <div
                      key={repo.id}
                      className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-mono text-xs text-[#FFFFFF]">
                          {repo.fullName} · {repo.language} · {repo.publicationStatus}
                        </div>
                        <div className="text-xs text-[#FFFFFF] mt-1">
                          {repo.description}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRepoId(repo.id);
                            setRepoForm({
                              name: repo.name || '',
                              fullName: repo.fullName || '',
                              description: repo.description || '',
                              htmlUrl: repo.htmlUrl || '',
                              language: repo.language || 'TypeScript',
                              topicsText: (repo.topics || []).join(', '),
                              featured: Boolean(repo.featured),
                              initiativeCategory: repo.initiativeCategory || 'Core Engineering',
                              publicationStatus: repo.publicationStatus || 'PUBLISHED',
                              displayOrder: Number(repo.displayOrder) || 0,
                            });
                          }}
                          aria-label={`Edit ${repo.name}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteConfirmation(
                              'Delete Repository',
                              `Remove "${repo.fullName}" from database?`,
                              async () => {
                                await authedFetch(`/api/admin/open-source/${repo.id}`, {
                                  method: 'DELETE',
                                });
                                await notifySuccess(`Deleted repository "${repo.name}".`);
                              }
                            )
                          }
                          aria-label={`Delete ${repo.name}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODULE 06: RESEARCH MANAGEMENT */}
            {activeModule === 'research' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const payload = {
                        ...researchForm,
                        technologies: researchForm.technologiesText
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      if (editingResearchId) {
                        await authedFetch(`/api/admin/research/${editingResearchId}`, {
                          method: 'PUT',
                          body: JSON.stringify(payload),
                        });
                        setEditingResearchId(null);
                        await notifySuccess(`Updated research study "${payload.title}".`);
                      } else {
                        await authedFetch('/api/admin/research', {
                          method: 'POST',
                          body: JSON.stringify(payload),
                        });
                        await notifySuccess('Added research study to Vault.');
                      }
                      setResearchForm({
                        title: '',
                        category: 'Research Projects',
                        description: '',
                        problem: '',
                        proposedApproach: '',
                        technologiesText: '',
                        status: 'RESEARCH',
                        futurePossibilities: '',
                        documentationNotes: '',
                        publicationStatus: 'PUBLISHED',
                        displayOrder: 0,
                      });
                    } catch (err: any) {
                      setStatusBanner({ type: 'error', message: err.message });
                    }
                  }}
                  className="lg:col-span-5 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {editingResearchId ? 'Edit Research Study' : 'Log Idea / Research Study'}
                    </h2>
                    {editingResearchId && (
                      <button
                        type="button"
                        onClick={() => setEditingResearchId(null)}
                        className="text-xs font-mono text-[#FFFFFF]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Research Title"
                    value={researchForm.title}
                    onChange={(e) =>
                      setResearchForm({ ...researchForm, title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={researchForm.category}
                      onChange={(e) =>
                        setResearchForm({ ...researchForm, category: e.target.value })
                      }
                      className="px-2 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      <option value="Upcoming Ideas">Upcoming Ideas</option>
                      <option value="Research Projects">Research Projects</option>
                      <option value="Technical Experiments">Technical Experiments</option>
                      <option value="Product Concepts">Product Concepts</option>
                      <option value="Future Technologies">Future Technologies</option>
                      <option value="Architecture Studies">Architecture Studies</option>
                    </select>
                    <select
                      value={researchForm.status}
                      onChange={(e) =>
                        setResearchForm({ ...researchForm, status: e.target.value })
                      }
                      className="px-2 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      <option value="IDEA">IDEA</option>
                      <option value="RESEARCH">RESEARCH</option>
                      <option value="PROTOTYPE">PROTOTYPE</option>
                      <option value="EXPERIMENT">EXPERIMENT</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                    <select
                      value={researchForm.publicationStatus}
                      onChange={(e) =>
                        setResearchForm({
                          ...researchForm,
                          publicationStatus: e.target.value as PublicationStatus,
                        })
                      }
                      className="px-2 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      {PUB_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Overview Description"
                    value={researchForm.description}
                    onChange={(e) =>
                      setResearchForm({ ...researchForm, description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="Problem Statement"
                    value={researchForm.problem}
                    onChange={(e) =>
                      setResearchForm({ ...researchForm, problem: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="Proposed Approach"
                    value={researchForm.proposedApproach}
                    onChange={(e) =>
                      setResearchForm({
                        ...researchForm,
                        proposedApproach: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    {editingResearchId ? 'Update Research Study' : 'Save Research Idea'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {(adminData?.researchIdeas || []).map((idea: any) => (
                    <div
                      key={idea.id}
                      className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-mono text-xs text-[#FFFFFF]">
                          {idea.status} · {idea.category} · {idea.publicationStatus}
                        </div>
                        <div className="font-display text-sm font-bold text-[#FFFFFF]">
                          {idea.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingResearchId(idea.id);
                            setResearchForm({
                              title: idea.title || '',
                              category: idea.category || 'Research Projects',
                              description: idea.description || '',
                              problem: idea.problem || '',
                              proposedApproach: idea.proposedApproach || '',
                              technologiesText: (idea.technologies || []).join(', '),
                              status: idea.status || 'RESEARCH',
                              futurePossibilities: idea.futurePossibilities || '',
                              documentationNotes: idea.documentationNotes || '',
                              publicationStatus: idea.publicationStatus || 'PUBLISHED',
                              displayOrder: Number(idea.displayOrder) || 0,
                            });
                          }}
                          aria-label={`Edit ${idea.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteConfirmation(
                              'Delete Research Study',
                              `Delete "${idea.title}" from PostgreSQL?`,
                              async () => {
                                await authedFetch(`/api/admin/research/${idea.id}`, {
                                  method: 'DELETE',
                                });
                                await notifySuccess(`Deleted research entry "${idea.title}".`);
                              }
                            )
                          }
                          aria-label={`Delete ${idea.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODULE 07: ACHIEVEMENTS MANAGEMENT */}
            {activeModule === 'achievements' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      if (editingAchievementId) {
                        await authedFetch(`/api/admin/achievements/${editingAchievementId}`, {
                          method: 'PUT',
                          body: JSON.stringify(achievementForm),
                        });
                        setEditingAchievementId(null);
                        await notifySuccess(`Updated achievement "${achievementForm.title}".`);
                      } else {
                        await authedFetch('/api/admin/achievements', {
                          method: 'POST',
                          body: JSON.stringify(achievementForm),
                        });
                        await notifySuccess('Added achievement record.');
                      }
                      setAchievementForm({
                        title: '',
                        organisation: '',
                        category: 'Certifications',
                        dateLabel: '',
                        description: '',
                        certificateImageUrl: '',
                        verificationUrl: '',
                        publicationStatus: 'PUBLISHED',
                        displayOrder: 0,
                        needsReview: false,
                      });
                    } catch (err: any) {
                      setStatusBanner({ type: 'error', message: err.message });
                    }
                  }}
                  className="lg:col-span-5 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {editingAchievementId
                        ? 'Edit Achievement / Certificate'
                        : 'Add Achievement / Certificate'}
                    </h2>
                    {editingAchievementId && (
                      <button
                        type="button"
                        onClick={() => setEditingAchievementId(null)}
                        className="text-xs font-mono text-[#FFFFFF]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Achievement Title"
                    value={achievementForm.title}
                    onChange={(e) =>
                      setAchievementForm({ ...achievementForm, title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Organisation"
                      value={achievementForm.organisation}
                      onChange={(e) =>
                        setAchievementForm({
                          ...achievementForm,
                          organisation: e.target.value,
                        })
                      }
                      className="px-2 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <select
                      value={achievementForm.category}
                      onChange={(e) =>
                        setAchievementForm({
                          ...achievementForm,
                          category: e.target.value,
                        })
                      }
                      className="px-2 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      <option value="Certifications">Certifications</option>
                      <option value="Internships">Internships</option>
                      <option value="Hackathons">Hackathons</option>
                      <option value="Workshops">Workshops</option>
                      <option value="Awards">Awards</option>
                      <option value="Technical Milestones">Technical Milestones</option>
                    </select>
                    <select
                      value={achievementForm.publicationStatus}
                      onChange={(e) =>
                        setAchievementForm({
                          ...achievementForm,
                          publicationStatus: e.target.value as PublicationStatus,
                        })
                      }
                      className="px-2 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      {PUB_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Date or Period Label"
                    value={achievementForm.dateLabel}
                    onChange={(e) =>
                      setAchievementForm({
                        ...achievementForm,
                        dateLabel: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Description"
                    value={achievementForm.description}
                    onChange={(e) =>
                      setAchievementForm({
                        ...achievementForm,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />

                  {/* Bucket: achievement-assets */}
                  <div className="p-3 rounded-xl bg-[#050505] border border-[#262626] flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FFFFFF]">
                      BUCKET: achievement-assets
                    </span>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050505] border border-[#262626] text-xs cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#FFFFFF]" />
                      <span>Upload Certificate</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleBucketFileUpload('achievement-assets', f, (url) =>
                              setAchievementForm((prev) => ({
                                ...prev,
                                certificateImageUrl: url,
                              }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                  {achievementForm.certificateImageUrl && (
                    <div className="p-3 rounded-xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-3">
                      <img
                        src={achievementForm.certificateImageUrl}
                        alt="Certificate Preview"
                        referrerPolicy="no-referrer"
                        className="w-16 h-10 rounded-lg object-cover border border-[#262626]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleBucketFileDelete(
                            'achievement-assets',
                            achievementForm.certificateImageUrl,
                            () =>
                              setAchievementForm((prev) => ({
                                ...prev,
                                certificateImageUrl: '',
                              }))
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-mono text-red-400 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Certificate</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    {editingAchievementId ? 'Update Achievement' : 'Save Achievement'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {(adminData?.achievements || []).map((ach: any) => (
                    <div
                      key={ach.id}
                      className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-mono text-xs text-[#FFFFFF]">
                          {ach.category} · {ach.dateLabel} · {ach.publicationStatus}
                          {ach.needsReview ? ' · REVIEW' : ''}
                        </div>
                        <div className="font-display text-sm font-bold text-[#FFFFFF]">
                          {ach.title}
                        </div>
                        <div className="text-xs text-[#FFFFFF]">{ach.organisation}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAchievementId(ach.id);
                            setAchievementForm({
                              title: ach.title || '',
                              organisation: ach.organisation || '',
                              category: ach.category || 'Certifications',
                              dateLabel: ach.dateLabel || '',
                              description: ach.description || '',
                              certificateImageUrl: ach.certificateImageUrl || '',
                              verificationUrl: ach.verificationUrl || '',
                              publicationStatus: ach.publicationStatus || 'PUBLISHED',
                              displayOrder: Number(ach.displayOrder) || 0,
                              needsReview: Boolean(ach.needsReview),
                            });
                          }}
                          aria-label={`Edit ${ach.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteConfirmation(
                              'Delete Achievement',
                              `Delete achievement "${ach.title}"?`,
                              async () => {
                                await authedFetch(`/api/admin/achievements/${ach.id}`, {
                                  method: 'DELETE',
                                });
                                await notifySuccess(`Deleted achievement "${ach.title}".`);
                              }
                            )
                          }
                          aria-label={`Delete ${ach.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODULE 08: JOURNAL MANAGEMENT */}
            {activeModule === 'journal' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleSaveArticle}
                  className="lg:col-span-6 p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                      {editingArticleId ? 'Edit Journal Article' : 'Publish New Article'}
                    </h2>
                    {editingArticleId && (
                      <button
                        type="button"
                        onClick={() => setEditingArticleId(null)}
                        className="text-xs font-mono text-[#FFFFFF]"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Article Title"
                      value={articleForm.title}
                      onChange={(e) =>
                        setArticleForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                          slug: editingArticleId ? prev.slug : generateSlug(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="article-slug"
                      value={articleForm.slug}
                      onChange={(e) =>
                        setArticleForm({ ...articleForm, slug: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <select
                      value={articleForm.category}
                      onChange={(e) =>
                        setArticleForm({ ...articleForm, category: e.target.value })
                      }
                      className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      <option value="AI Development">AI Development</option>
                      <option value="Software Engineering">Software Engineering</option>
                      <option value="Project Case Studies">Project Case Studies</option>
                      <option value="Development Challenges">Development Challenges</option>
                      <option value="Experiments">Experiments</option>
                      <option value="Tutorials">Tutorials</option>
                      <option value="Product Updates">Product Updates</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={articleForm.readingTimeMinutes}
                      onChange={(e) =>
                        setArticleForm({
                          ...articleForm,
                          readingTimeMinutes: Number(e.target.value),
                        })
                      }
                      className="px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                    <select
                      value={articleForm.publicationStatus}
                      onChange={(e) =>
                        setArticleForm({
                          ...articleForm,
                          publicationStatus: e.target.value as PublicationStatus,
                        })
                      }
                      className="px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    >
                      {PUB_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Article Excerpt"
                    value={articleForm.excerpt}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, excerpt: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                  <textarea
                    rows={6}
                    required
                    placeholder="Markdown Content (Use ### for section headings)"
                    value={articleForm.content}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, content: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />

                  <div className="p-3 rounded-xl bg-[#050505] border border-[#262626] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#FFFFFF]">
                        BUCKET: article-assets
                      </span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050505] border border-[#262626] text-xs cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#FFFFFF]" />
                        <span>Upload Cover Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleBucketFileUpload('article-assets', f, (url) =>
                                setArticleForm((prev) => ({ ...prev, coverImage: url }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    {articleForm.coverImage && (
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#262626]">
                        <img
                          src={articleForm.coverImage}
                          alt="Article Cover Preview"
                          referrerPolicy="no-referrer"
                          className="w-16 h-10 rounded-lg object-cover border border-[#262626]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleBucketFileDelete(
                              'article-assets',
                              articleForm.coverImage,
                              () => setArticleForm((prev) => ({ ...prev, coverImage: '' }))
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-mono text-red-400 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Cover</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-6">
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={articleForm.featured}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, featured: e.target.checked })
                        }
                      />
                      <span>Featured Lead</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    {editingArticleId ? 'Update Article' : 'Save Article'}
                  </button>
                </form>

                <div className="lg:col-span-6 space-y-3">
                  {(adminData?.articles || []).map((art: any) => (
                    <div
                      key={art.id}
                      className="p-4 rounded-2xl bg-[#050505] border border-[#262626] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-mono text-xs text-[#FFFFFF]">
                          {art.category} · {art.publicationStatus}
                        </div>
                        <div className="font-display text-sm font-bold text-[#FFFFFF]">
                          {art.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingArticleId(art.id);
                            setArticleForm({
                              title: art.title,
                              slug: art.slug,
                              excerpt: art.excerpt,
                              content: art.content,
                              category: art.category,
                              coverImage: art.coverImage || '',
                              readingTimeMinutes: art.readingTimeMinutes || 5,
                              featured: Boolean(art.featured),
                              publicationStatus: art.publicationStatus || (art.published ? 'PUBLISHED' : 'DRAFT'),
                              displayOrder: Number(art.displayOrder) || 0,
                            });
                          }}
                          aria-label={`Edit ${art.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteConfirmation(
                              'Delete Journal Article',
                              `Permanently delete "${art.title}"?`,
                              async () => {
                                await authedFetch(`/api/admin/articles/${art.id}`, {
                                  method: 'DELETE',
                                });
                                await notifySuccess(`Deleted article "${art.title}".`);
                              }
                            )
                          }
                          aria-label={`Delete ${art.title}`}
                          className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODULE 09: ENQUIRIES MANAGEMENT */}
            {activeModule === 'enquiries' && (
              <div className="space-y-4">
                {(adminData?.enquiries || []).length === 0 ? (
                  <div className="p-10 rounded-2xl bg-[#050505] border border-[#262626] text-center text-sm text-[#FFFFFF]">
                    No enquiries received yet.
                  </div>
                ) : (
                  (adminData?.enquiries || []).map((enq: any) => (
                    <div
                      key={enq.id}
                      className="p-6 rounded-2xl bg-[#050505] border border-[#262626] space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="font-mono text-xs text-[#FFFFFF]">
                            {enq.enquiryType} · STATUS: {enq.status}
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                            {enq.subject}
                          </h3>
                          <div className="text-xs text-[#FFFFFF]">
                            From: <strong className="text-[#FFFFFF]">{enq.name}</strong> ({enq.email})
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={enq.status}
                            aria-label={`Status for ${enq.subject}`}
                            onChange={async (e) => {
                              await authedFetch(`/api/admin/enquiries/${enq.id}`, {
                                method: 'PUT',
                                body: JSON.stringify({
                                  status: e.target.value,
                                  isRead: true,
                                }),
                              });
                              await notifySuccess('Updated enquiry status.');
                            }}
                            className="px-3 py-1.5 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                          >
                            <option value="NEW">NEW</option>
                            <option value="READ">READ</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="RESOLVED">RESOLVED</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              requestDeleteConfirmation(
                                'Delete Enquiry',
                                `Delete enquiry from "${enq.name}"?`,
                                async () => {
                                  await authedFetch(`/api/admin/enquiries/${enq.id}`, {
                                    method: 'DELETE',
                                  });
                                  await notifySuccess('Deleted enquiry.');
                                }
                              )
                            }
                            aria-label={`Delete enquiry from ${enq.name}`}
                            className="p-2 rounded-lg bg-[#050505] border border-[#262626] text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="p-4 rounded-xl bg-[#050505] border border-[#262626] text-sm text-[#FFFFFF] leading-relaxed">
                        {enq.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* MODULE 10: WEBSITE SETTINGS */}
            {activeModule === 'settings' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await authedFetch('/api/admin/settings', {
                    method: 'PUT',
                    body: JSON.stringify(settingsForm),
                  });
                  await notifySuccess('Updated global website, founder, and SEO settings.');
                }}
                className="max-w-4xl p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      BRAND NAME
                    </label>
                    <input
                      type="text"
                      value={settingsForm.brandName}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, brandName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      TAGLINE
                    </label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                    HERO QUOTE
                  </label>
                  <textarea
                    rows={2}
                    value={settingsForm.heroQuote}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, heroQuote: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                    HERO SUPPORTING TEXT
                  </label>
                  <textarea
                    rows={2}
                    value={settingsForm.heroSupportingText}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        heroSupportingText: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      STUDIO PHILOSOPHY TITLE
                    </label>
                    <input
                      type="text"
                      value={settingsForm.studioPhilosophyTitle}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          studioPhilosophyTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      HERO IMAGE URL
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroImageUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, heroImageUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                    STUDIO PHILOSOPHY BODY
                  </label>
                  <textarea
                    rows={3}
                    value={settingsForm.studioPhilosophyBody}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        studioPhilosophyBody: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      VISION STATEMENT
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.aboutVision}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, aboutVision: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      MISSION STATEMENT
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.aboutMission}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, aboutMission: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      ACADEMIC DEGREE
                    </label>
                    <input
                      type="text"
                      value={settingsForm.academicDegree}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, academicDegree: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      ACADEMIC INSTITUTION
                    </label>
                    <input
                      type="text"
                      value={settingsForm.academicInstitution}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          academicInstitution: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      SEO TITLE
                    </label>
                    <input
                      type="text"
                      value={settingsForm.seoTitle}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, seoTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      GITHUB URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.githubUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, githubUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                >
                  Save Global Settings
                </button>
              </form>
            )}

            {/* MODULE 11: ADMIN PROFILE & PASSWORD MANAGEMENT */}
            {activeModule === 'profile' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await authedFetch('/api/admin/profile', {
                      method: 'PUT',
                      body: JSON.stringify(profileForm),
                    });
                    await notifySuccess('Updated administrator profile in PostgreSQL.');
                  }}
                  className="p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-5"
                >
                  <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                    Administrator Profile &amp; Portrait
                  </h2>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      DISPLAY NAME
                    </label>
                    <input
                      type="text"
                      value={profileForm.displayName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, displayName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      DESIGNATION
                    </label>
                    <input
                      type="text"
                      value={profileForm.designation}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, designation: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-[#050505] border border-[#262626] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#FFFFFF]">
                        BUCKET: founder-assets
                      </span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050505] border border-[#262626] text-xs cursor-pointer hover:border-[#FFFFFF]">
                        <Upload className="w-3.5 h-3.5 text-[#FFFFFF]" />
                        <span>Upload Portrait</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleBucketFileUpload('founder-assets', f, (url) =>
                                setProfileForm((prev) => ({ ...prev, avatarUrl: url }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    {profileForm.avatarUrl && (
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#262626]">
                        <img
                          src={profileForm.avatarUrl}
                          alt="Founder Portrait Preview"
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-[#262626]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleBucketFileDelete(
                              'founder-assets',
                              profileForm.avatarUrl,
                              () => setProfileForm((prev) => ({ ...prev, avatarUrl: '' }))
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-mono text-red-400 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Portrait</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    Save Profile Changes
                  </button>
                </form>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await updateAdminPassword(
                        passwordForm.currentPassword,
                        passwordForm.newPassword
                      );
                      setPasswordForm({ currentPassword: '', newPassword: '' });
                      setStatusBanner({
                        type: 'success',
                        message: 'Administrator password updated successfully.',
                      });
                    } catch (err: any) {
                      setStatusBanner({
                        type: 'error',
                        message: err.message || 'Password update failed.',
                      });
                    }
                  }}
                  className="p-8 rounded-2xl bg-[#050505] border border-[#262626] space-y-5"
                >
                  <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                    Password Management
                  </h2>
                  <p className="text-xs text-[#FFFFFF] leading-relaxed">
                    Update your administrator password. Passwords are protected via cryptographic PBKDF2-SHA512 hashing.
                  </p>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      CURRENT PASSWORD *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#FFFFFF] mb-1">
                      NEW PASSWORD (MIN 8 CHARACTERS) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#262626] text-[#FFFFFF]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl text-xs font-semibold text-[#000000] bg-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000]"
                  >
                    Update Administrator Password
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
