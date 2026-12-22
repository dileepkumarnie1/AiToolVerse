// D20: audience lists, India notes and prompts (src/data/audiences.json, india.json, prompts.json), checked by
// `npm run validate`. Pure helpers; U18 renders them. A rupee price is only ever a plan the vendor lists in INR,
// read from the tool's checked offer while it is current: never converted, never typed into these files.
import { isCurrent } from './offer.ts';
import type { Plan, Tool } from './types';

export interface Audience {
  id: string;
  label: string;
  intro: string;
  capabilities: string[];
  tools: string[];
  pipelines: string[];
  prompts: string[];
}

export interface IndiaNote {
  slug: string;
  note: string;
}

export interface IndiaData {
  intro: string;
  tools: IndiaNote[];
}

export interface PromptEntry {
  id: string;
  title: string;
  capability: string;
  prompt: string;
  tools: string[];
  pipeline?: string;
}

/** The plans a tool's current checked offer lists in rupees, cheapest first. Empty when none, or when stale. */
export function rupeePlans(tool: Pick<Tool, 'offer'>, today: string): Plan[] {
  const offer = tool.offer;
  if (!offer || !isCurrent(offer.checkedAt, today)) return [];
  return (offer.plans ?? []).filter((p) => p.currency === 'INR').sort((a, b) => a.amount - b.amount);
}
