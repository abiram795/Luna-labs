export type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface FounderExperienceItem {
  period: string;
  role: string;
  organisation: string;
  summary: string;
}

export interface FounderSkillGroup {
  category: string;
  items: string[];
}

export interface TechStackGroup {
  domain: string;
  tools: string;
}

export interface SiteSettings {
  id: string;
  brandName: string;
  tagline: string;
  positioning: string;
  heroQuote: string;
  heroSupportingText: string;
  heroImageUrl: string | null;
  studioPhilosophyTitle: string | null;
  studioPhilosophyBody: string | null;
  aboutVision: string | null;
  aboutMission: string | null;
  founderName: string;
  founderRole: string;
  founderHeadline: string;
  academicDegree: string | null;
  academicInstitution: string | null;
  academicPeriod: string | null;
  academicScore: string | null;
  founderExperience: FounderExperienceItem[];
  founderSkills: FounderSkillGroup[];
  techStackGroups: TechStackGroup[];
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  hashnodeUrl: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string | null;
  category: string;
  technologies: string[];
  status: string;
  featured: boolean;
  published: boolean;
  publicationStatus: PublicationStatus;
  displayOrder: number;
  needsReview: boolean;
  thumbnailUrl: string | null;
  coverImage: string | null;
  liveDemoUrl: string | null;
  githubUrl: string | null;
  videoDemoUrl: string | null;
  introduction: string | null;
  problemStatement: string | null;
  proposedSolution: string | null;
  keyFeatures: string[];
  architecture: string | null;
  developmentJourney: string | null;
  challenges: string | null;
  futureRoadmap: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectImageRecord {
  id: string;
  projectId: string;
  imageUrl: string;
  caption: string | null;
  displayOrder: number;
}

export interface LabDivisionRecord {
  id: string;
  slug: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  accentColor: string;
  technologies: string[];
  researchUpdates: string[];
  projectSlugs: string[];
  publicationStatus: PublicationStatus;
  needsReview: boolean;
  displayOrder: number;
}

export interface ExperimentRecord {
  id: string;
  labDivisionId: string | null;
  title: string;
  code: string;
  divisionName: string;
  summary: string;
  status: string;
  progress: number | null;
  technologies: string[];
  repositoryUrl: string | null;
  publicationStatus: PublicationStatus;
  needsReview: boolean;
  updatedAt: string;
}

export interface SolutionRecord {
  id: string;
  slug: string;
  industry: string;
  title: string;
  problem: string;
  solution: string;
  technologies: string[];
  benefits: string[];
  relatedProjects: string[];
  publicationStatus: PublicationStatus;
  needsReview: boolean;
  displayOrder: number;
}

export interface OpenSourceRepoRecord {
  id: string;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  language: string;
  topics: string[];
  featured: boolean;
  initiativeCategory: string;
  publicationStatus: PublicationStatus;
  displayOrder: number;
  needsReview: boolean;
}

export interface ResearchIdeaRecord {
  id: string;
  title: string;
  category: string;
  description: string;
  problem: string;
  proposedApproach: string;
  technologies: string[];
  status: 'IDEA' | 'RESEARCH' | 'PROTOTYPE' | 'EXPERIMENT' | 'COMPLETED' | string;
  futurePossibilities: string;
  documentationNotes: string | null;
  publicationStatus: PublicationStatus;
  displayOrder: number;
  needsReview: boolean;
  updatedAt: string;
}

export interface AchievementRecord {
  id: string;
  title: string;
  organisation: string;
  category: string;
  dateLabel: string;
  description: string;
  certificateImageUrl: string | null;
  verificationUrl: string | null;
  verifiedRecord: boolean;
  publicationStatus: PublicationStatus;
  displayOrder: number;
  needsReview: boolean;
}

export interface ArticleRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  authorRole: string;
  coverImage: string | null;
  readingTimeMinutes: number;
  featured: boolean;
  published: boolean;
  publicationStatus: PublicationStatus;
  displayOrder: number;
  needsReview: boolean;
  publishedAt: string;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  enquiryType: string;
  message: string;
  status: 'NEW' | 'READ' | 'IN_PROGRESS' | 'RESOLVED' | string;
  isRead: boolean;
  createdAt: string;
}

export interface ProfileRecord {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  avatarUrl: string | null;
  designation: string | null;
  bio: string | null;
}

export interface PlatformBootstrapData {
  settings: SiteSettings | null;
  projects: ProjectRecord[];
  projectImages: ProjectImageRecord[];
  labDivisions: LabDivisionRecord[];
  experiments: ExperimentRecord[];
  solutions: SolutionRecord[];
  openSourceRepositories: OpenSourceRepoRecord[];
  researchIdeas: ResearchIdeaRecord[];
  achievements: AchievementRecord[];
  articles: ArticleRecord[];
}

export interface PaginatedProjectsResponse {
  items: ProjectRecord[];
  total: number;
  totalPublished: number;
  page: number;
  limit: number;
  totalPages: number;
  categories: string[];
  statuses: string[];
}
