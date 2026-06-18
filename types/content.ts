export interface Project {
  id: string;
  slug: string;                  // URL-safe, e.g. "rag-pipeline"
  title: string;
  description: string;
  image: string;                 // path relative to /public or absolute URL
  techStack: string[];
  category: ProjectCategory;
  githubUrl?: string;
  liveDemoUrl?: string;
  caseStudy?: CaseStudy | null;
}

export type ProjectCategory =
  | 'AI Projects'
  | 'Cloud Projects'
  | 'Software Engineering Projects';

export interface CaseStudy {
  overview?: string;
  problemStatement?: string;
  technicalApproach?: string;
  keyDecisions?: string;
  results?: string;
  techStackUsed?: string[];
}

export interface ExperiencePillar {
  title: 'Software Engineering' | 'Cloud Engineering' | 'AI Engineering & Research';
  skills: string[];
}

export interface ResearchEntry {
  title: string;
  venue: string;                 // conference or journal name
  date: string;                  // "Month YYYY" format e.g. "June 2025"
  url?: string;                  // undefined or empty → non-clickable
  type: 'publication' | 'presentation';
}

export interface ResearchSection {
  summary: string;
  currentWork: string;
  interests: string[];
  publications: ResearchEntry[];
  presentations: ResearchEntry[];
}

export interface WritingLink {
  label: string;                 // "Substack" | "LinkedIn"
  url: string;
}

export interface WritingSection {
  title: string;                 // "Thoughts on AI"
  topics: string[];
  links: WritingLink[];
}

export interface SkillCategory {
  category: SkillCategoryName;
  skills: string[];
}

export type SkillCategoryName =
  | 'AI & Machine Learning'
  | 'AI Engineering'
  | 'Cloud Engineering'
  | 'Software Engineering'
  | 'Research';

export interface AboutContent {
  summary: string;
  imagePath: string;
  imageAlt: string;
}

export interface ContactContent {
  email: string;
  linkedin: string;
  github: string;
  substack: string;
}

export interface SiteConfig {
  siteUrl: string;
  siteName: string;
  defaultOgImage: string;
}
