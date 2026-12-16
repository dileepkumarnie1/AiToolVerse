export type Pricing = 'free' | 'freemium' | 'paid';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

// Verified product facts. Mirrors offerSchema and factsSchema in scripts/lib/catalog.mjs; keep both in sync.
export type Access = 'free' | 'free-plan' | 'trial' | 'credits' | 'paid' | 'unknown';
export type Billing = 'subscription' | 'usage' | 'once' | 'quote' | 'none' | 'unknown';
export type Platform = 'web' | 'windows' | 'macos' | 'linux' | 'ios' | 'android' | 'browser-extension' | 'cli' | 'api';

export interface Plan {
  name: string;
  /** In the currency's minor units (cents for USD). */
  amount: number;
  currency: string;
  period: 'month' | 'year' | 'once' | 'usage';
  unit: 'person' | 'team' | 'usage';
  usageUnit?: string;
  region?: string;
  annualCommitment?: boolean;
  /** Set when the price comes from a different official page than offer.source. */
  source?: string;
}

/** Where a fact came from and when it was read there. */
export interface Evidence {
  source: string;
  checkedAt: string;
}

export interface Offer extends Evidence {
  access: Access;
  billing: Billing;
  plans?: Plan[];
  trial?: { days: number; cardRequired?: boolean };
  freeLimits?: string;
  renewal?: 'automatic' | 'manual';
}

export interface Fact<T> extends Evidence {
  value: T;
  /** Plan names the fact applies to, when it does not hold on every plan. */
  plans?: string[];
  note?: string;
}

/** A missing fact means it has not been checked, never "no". */
export interface ToolFacts {
  platforms?: Fact<Platform[]>;
  offline?: Fact<'yes' | 'no'>;
  accountRequired?: Fact<'yes' | 'no'>;
  api?: Fact<'yes' | 'no'>;
  integrations?: Fact<string[]>;
  collaboration?: Fact<'yes' | 'no'>;
  fileTypes?: Fact<string[]>;
  commercialUse?: Fact<'yes' | 'no'>;
  trainsOnUserData?: Fact<'yes' | 'no'>;
}

/** Compact, verified facets for search and filters (src/lib/offer.ts). Each key is present only when known. */
export interface ToolFacets {
  access?: Exclude<Access, 'unknown'>;
  trialDays?: number;
  /** Lowest listed price: [amount in minor units, currency, period]. */
  from?: [number, string, Plan['period']];
  /** Lowest per-person price in each currency and billing period, regional plans included: [amount, currency, period]. */
  prices?: [number, string, 'month' | 'year'][];
  /** When the offer (access, trial, prices) was checked. Search treats it as current for FRESH_DAYS (src/lib/intent.ts). */
  checked?: string;
  platforms?: Platform[];
  /** True when every plan works offline. */
  offline?: true;
  /** True when it can be used without an account. */
  noAccount?: true;
}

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
  /** What it costs, from its official pricing page. Absent when not checked. */
  offer?: Offer;
  facts?: ToolFacts;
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
  /** Verified facets, present only for tools with checked facts. */
  facets?: ToolFacets;
  /** True for open-source tools (the catalog's editorial flag). */
  openSource?: boolean;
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
  offer?: Offer;
  facts?: ToolFacts;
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
