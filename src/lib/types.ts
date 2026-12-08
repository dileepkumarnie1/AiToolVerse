export type Pricing = 'free' | 'freemium' | 'paid';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Tool {
  slug: string;
  name: string;
  url: string;
  tagline: string;
  about?: string;
  pros: string[];
  cons: string[];
  capabilities: string[];
  pricing: Pricing;
  openSource: boolean;
  skillLevel: SkillLevel;
  popularity: number;
  addedAt: string;
  reviewedAt?: string;
  source: 'legacy' | 'hackernews' | 'producthunt' | 'suggestion' | 'manual' | 'research';
  sourceUrl?: string;
  /** Set at build time when public/logos/<slug>.webp exists. */
  logo?: boolean;
}

export interface Capability {
  id: string;
  label: string;
  category: string;
  keywords: string[];
  howTo: string[];
  samplePrompt: string;
}

export interface Category {
  id: string;
  label: string;
  description: string;
}

export interface Choice {
  id: string;
  label: string;
  description?: string;
  capabilities: string[];
}

export interface PipelineStep {
  title: string;
  description: string;
  capability: string;
  tools: string[];
  tip?: string;
}

export interface Pipeline {
  slug: string;
  title: string;
  outcome: string;
  summary: string;
  goals: string[];
  interests: string[];
  difficulty: SkillLevel;
  timeToResult: string;
  steps: PipelineStep[];
}

/** Compact tool shape shipped to the browser for search and recommendations. */
export interface ToolIndexEntry {
  slug: string;
  name: string;
  tagline: string;
  capabilities: string[];
  category: string;
  pricing: Pricing;
  skillLevel: SkillLevel;
  popularity: number;
  addedAt: string;
  logo?: boolean;
  /** Hacker News points in the last 30 days, when the tool was discussed. */
  trend?: number;
}

/** A tool's entry for the custom comparison: the index entry plus the details the comparison table shows. */
export interface ToolCompareEntry extends ToolIndexEntry {
  url: string;
  pros: string[];
  cons: string[];
  openSource: boolean;
  /** Number of pipelines that use the tool. */
  pipelines: number;
  trendPoints?: number;
  /** True when /alternatives/<slug>/ exists. */
  alternatives: boolean;
}

export interface PipelineIndexEntry {
  slug: string;
  title: string;
  outcome: string;
  goals: string[];
  interests: string[];
  difficulty: SkillLevel;
  timeToResult: string;
  capabilities: string[];
  stepCount: number;
  /** The first tool of each step, in order, for the logo chain on pipeline cards. */
  flow: { slug: string; name: string; logo?: boolean }[];
}

export interface Profile {
  goals: string[];
  tasks: string[];
  interests: string[];
  skill: SkillLevel;
  budget: Pricing;
}

/** How much a tool was discussed on Hacker News in the measured window (see scripts/trends.mjs). */
export interface Trend {
  points: number;
  stories: number;
  top: { id: string; title: string; points: number };
}

export interface TrendData {
  source: string;
  windowDays: number;
  updatedAt: string;
  tools: Record<string, Trend>;
  /** The ranking this one replaced, kept to show movement. Absent on the first refresh. */
  previous?: { updatedAt: string; tools: Record<string, { points: number; top: { id: string } }> };
}

export interface Comparison {
  slug: string;
  a: Tool;
  b: Tool;
  /** What kind of tool both are, e.g. "AI chat assistants". */
  group: string;
}

export interface WeeklyNewsItem {
  title: string;
  url: string;
  source: string;
  points?: number;
  discussion?: string;
}

/** One "This week in AI" issue (src/data/weekly/<date>.json). */
export interface WeeklyIssue {
  slug: string;
  number: number;
  date: string;
  title: string;
  intro: string;
  news: WeeklyNewsItem[];
  tools: string[];
}
