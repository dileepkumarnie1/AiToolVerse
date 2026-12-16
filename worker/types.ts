// Shapes shared by the agent-ready checker Worker (worker/) and its page (src/components/AgentCheck.tsx).
import type { ApiErrorCode } from './errors.ts';

export type Status = 'pass' | 'warn' | 'fail' | 'info';
export type Section = 'access' | 'readable' | 'usable' | 'security';
export type ScoredSection = Exclude<Section, 'security'>;

export interface CheckResult {
  id: string;
  section: Section;
  status: Status;
  title: string;
  /** What was found, in plain words. Text only: the page shows it as text, never as HTML. */
  detail: string;
  /** How much the check counts in its section. Info results count for nothing. */
  weight: number;
  /** A new standard few sites use yet: credit when present, weight 0 when missing. */
  emerging?: boolean;
}

export interface SiteFacts {
  name: string;
  description: string;
  lang?: string;
  /** Main pages found in the page's navigation, same site only. */
  navLinks: { text: string; url: string }[];
  /** Page addresses from the sitemap, same site only. */
  sitemapUrls: string[];
  /** AI agents that robots.txt blocks from the home page. */
  blockedAgents: string[];
  /** What the site is built with, when it can be told from the page. */
  platform?: string;
  /** Who serves the site, from response headers. */
  hosting?: string;
  /** A docs. or developer(s). host of the same site that the menu links to. It is not scanned. */
  docsHost?: string;
}

export interface ScanReport {
  url: string;
  finalUrl: string;
  host: string;
  checkedAt: string;
  /** Agent-readiness score, 0 to 100, from the access, readable and usable sections. */
  score: number;
  sections: Record<ScoredSection, number>;
  security: { passed: number; total: number };
  checks: CheckResult[];
  site: SiteFacts;
  /** Set when the page itself could not be read: why, in plain words. The score then rests on site files only. */
  partial?: string;
}

/** An API error: an RFC 9457 problem document. `code` and `error` stay for the page and older clients. */
export interface ScanError {
  type: string;
  title: string;
  status: number;
  /** The same text as `error`. */
  detail: string;
  /** How to fix the request, in plain words. */
  hint: string;
  code: ApiErrorCode;
  error: string;
}
