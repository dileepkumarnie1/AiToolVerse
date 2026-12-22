import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

export const ROOT = new URL('../../', import.meta.url).pathname;
export const TOOLS_DIR = join(ROOT, 'src/data/tools');
export const PIPELINES_FILE = join(ROOT, 'src/data/pipelines.json');
export const RIVALS_FILE = join(ROOT, 'src/data/rivals.json');
export const TAXONOMY = JSON.parse(readFileSync(join(ROOT, 'src/data/taxonomy.json'), 'utf8'));

const capabilityIds = TAXONOMY.capabilities.map((c) => c.id);
const plainText = (min, max) =>
  z.string().trim().min(min).max(max).refine((s) => !/[<>]/.test(s), 'must not contain HTML');

export const httpsUrl = z
  .url()
  .refine((u) => {
    const { protocol, hostname } = new URL(u);
    return protocol === 'https:' && hostname.includes('.') && !/^[\d.]+$/.test(hostname) && hostname !== 'localhost';
  }, 'must be a public https URL');

// ---------- Verified product facts (optional) ----------
// What a tool costs and does, each fact with the official page it came from and the day it was read there.
// A missing fact means "not checked", never "no". Only add a fact after reading its source; reviewedAt stays
// the date of a whole-entry review. Shapes are mirrored in src/lib/types.ts.

const isRealDate = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
/** A real calendar date, not in the future: the day a fact was read on its source. */
export const checkedDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate, 'must be a real date')
  .refine((s) => s <= new Date().toISOString().slice(0, 10), 'must not be in the future');

const CURRENCIES = new Set(Intl.supportedValuesOf('currency'));

export const ACCESS = ['free', 'free-plan', 'trial', 'credits', 'paid', 'unknown'];
export const BILLING = ['subscription', 'usage', 'once', 'quote', 'none', 'unknown'];
// Which `access` values each existing `pricing` label allows. `freemium` means "a free plan or a free trial".
export const ACCESS_FOR_PRICING = {
  free: ['free', 'unknown'],
  freemium: ['free-plan', 'trial', 'credits', 'unknown'],
  paid: ['paid', 'unknown'],
};

const planSchema = z
  .object({
    name: plainText(1, 60),
    /** Price in the currency's minor units (cents for USD, yen for JPY), so no floating-point rounding. */
    amount: z.number().int().min(0).max(100_000_000),
    currency: z.string().regex(/^[A-Z]{3}$/).refine((c) => CURRENCIES.has(c), 'must be an ISO 4217 currency code'),
    period: z.enum(['month', 'year', 'once', 'usage']),
    unit: z.enum(['person', 'team', 'usage']),
    /** What one unit of usage is, e.g. "1M input tokens". Required when unit is "usage". */
    usageUnit: plainText(2, 40).optional(),
    /** ISO 3166 country code when the price applies to one region only. */
    region: z.string().regex(/^[A-Z]{2}$/).optional(),
    /** True when this price needs a yearly commitment, even if billed monthly. */
    annualCommitment: z.boolean().optional(),
    /** The official page this price was read on, when it is not offer.source (a help article, a country page). */
    source: httpsUrl.optional(),
  })
  .strict();

export const offerSchema = z
  .object({
    access: z.enum(ACCESS),
    billing: z.enum(BILLING),
    plans: z.array(planSchema).min(1).max(8).optional(),
    // Trial terms are kept apart from paid terms: who can try it, for how long, with or without a card.
    trial: z
      .object({ days: z.number().int().min(1).max(365), cardRequired: z.boolean().optional() })
      .strict()
      .optional(),
    /** What the free plan, credits or trial include, in plain words, as the source states it. */
    freeLimits: plainText(3, 200).optional(),
    renewal: z.enum(['automatic', 'manual']).optional(),
    source: httpsUrl,
    checkedAt: checkedDate,
  })
  .strict();

// Typed fact keys, so the comparison engine (D05) can line facts up across tools.
export const PLATFORMS = ['web', 'windows', 'macos', 'linux', 'ios', 'android', 'browser-extension', 'cli', 'api'];
const fact = (value) =>
  z
    .object({
      value,
      /** Plan names (from offer.plans) the fact applies to, when it does not hold on every plan. */
      plans: z.array(plainText(1, 60)).min(1).max(8).optional(),
      note: plainText(3, 200).optional(),
      source: httpsUrl,
      checkedAt: checkedDate,
    })
    .strict();
const yesNo = fact(z.enum(['yes', 'no']));

export const factsSchema = z
  .object({
    platforms: fact(z.array(z.enum(PLATFORMS)).min(1).max(PLATFORMS.length)).optional(),
    offline: yesNo.optional(),
    accountRequired: yesNo.optional(),
    api: yesNo.optional(),
    integrations: fact(z.array(plainText(2, 40)).min(1).max(12)).optional(),
    collaboration: yesNo.optional(),
    /** File extensions it can open or produce, lower case without the dot. */
    fileTypes: fact(z.array(z.string().regex(/^[a-z0-9]{1,10}$/)).min(1).max(20)).optional(),
    commercialUse: yesNo.optional(),
    /** Whether the vendor trains its models on what users put in by default. */
    trainsOnUserData: yesNo.optional(),
  })
  .strict();
/** Owner decision H05: a checked offer counts as current for this many days (same as src/lib/offer.ts; a test keeps them equal). */
export const FRESH_DAYS = 60;

export const FACT_KEYS = Object.keys(factsSchema.shape);

const duplicates = (items) => items.filter((item, i) => items.indexOf(item) !== i);

/** Cross-field checks: facts that contradict each other or the entry's own pricing label. */
function checkOfferAndFacts(tool, ctx) {
  const { offer, facts, pricing } = tool;
  const issue = (path, message) => ctx.addIssue({ code: 'custom', path, message });
  if (offer) {
    if (!ACCESS_FOR_PRICING[pricing].includes(offer.access)) issue(['offer', 'access'], `"${offer.access}" contradicts pricing "${pricing}"`);
    if (offer.access === 'trial' && !offer.trial) issue(['offer', 'trial'], 'access "trial" needs the trial terms');
    if (offer.trial && !['trial', 'free-plan', 'credits', 'unknown'].includes(offer.access)) issue(['offer', 'trial'], `a trial contradicts access "${offer.access}"`);
    if (offer.access === 'free' && !['none', 'unknown'].includes(offer.billing)) issue(['offer', 'billing'], 'a free tool has no billing');
    if (offer.access !== 'free' && offer.billing === 'none' && offer.access !== 'unknown') issue(['offer', 'billing'], `"none" contradicts access "${offer.access}"`);
    if (offer.freeLimits && ['paid', 'free'].includes(offer.access)) issue(['offer', 'freeLimits'], `free limits contradict access "${offer.access}"`);
    const plans = offer.plans ?? [];
    plans.forEach((p, i) => {
      if (p.unit === 'usage' && !p.usageUnit) issue(['offer', 'plans', i, 'usageUnit'], 'a usage price needs its unit');
      if (p.unit !== 'usage' && p.usageUnit) issue(['offer', 'plans', i, 'usageUnit'], 'only usage prices have a usage unit');
      if ((p.period === 'usage') !== (p.unit === 'usage')) issue(['offer', 'plans', i, 'period'], 'period "usage" and unit "usage" go together');
      if (p.annualCommitment && p.period === 'once') issue(['offer', 'plans', i, 'annualCommitment'], 'a one-time price has no annual commitment');
      if (p.amount > 0 && offer.billing === 'none') issue(['offer', 'plans', i, 'amount'], 'a paid plan contradicts billing "none"');
    });
    for (const d of duplicates(plans.map((p) => [p.name, p.period, p.unit, p.region ?? '', p.currency].join('|'))))
      issue(['offer', 'plans'], `duplicate plan "${d.split('|')[0]}" (same name, period, unit, region and currency)`);
  }
  if (facts) {
    const planNames = new Set((offer?.plans ?? []).map((p) => p.name));
    for (const [key, f] of Object.entries(facts))
      for (const name of f.plans ?? []) if (!planNames.has(name)) issue(['facts', key, 'plans'], `"${name}" is not one of offer.plans`);
    const platforms = facts.platforms?.value ?? [];
    if (facts.api?.value === 'no' && !facts.api.plans && platforms.includes('api')) issue(['facts', 'api'], 'contradicts platforms, which list "api"');
    if (facts.offline?.value === 'yes' && platforms.length && platforms.every((p) => p === 'web' || p === 'browser-extension' || p === 'api'))
      issue(['facts', 'offline'], 'offline use contradicts web-only platforms');
    for (const key of ['integrations', 'fileTypes', 'platforms']) {
      const dup = duplicates(facts[key]?.value ?? []);
      if (dup.length) issue(['facts', key], `listed twice: ${[...new Set(dup)].join(', ')}`);
    }
  }
}

export const toolSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60),
    name: plainText(1, 80),
    url: httpsUrl,
    tagline: plainText(10, 220),
    about: plainText(0, 1500).optional(),
    pros: z.array(plainText(2, 200)).max(6).default([]),
    cons: z.array(plainText(2, 200)).max(6).default([]),
    capabilities: z.array(z.enum(capabilityIds)).min(1).max(5),
    pricing: z.enum(['free', 'freemium', 'paid']),
    openSource: z.boolean().default(false),
    skillLevel: z.enum(['beginner', 'intermediate', 'advanced']),
    popularity: z.number().int().min(0).max(100),
    addedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    // Date someone last checked the entry against the tool's own site. Set it only after checking.
    reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    source: z.enum(['legacy', 'hackernews', 'producthunt', 'suggestion', 'manual', 'research']),
    sourceUrl: httpsUrl.optional(),
    offer: offerSchema.optional(),
    facts: factsSchema.optional(),
  })
  .strict()
  .superRefine(checkOfferAndFacts);

export const pipelineSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: plainText(5, 90),
    outcome: plainText(10, 200),
    summary: plainText(20, 400),
    goals: z.array(z.enum(TAXONOMY.goals.map((g) => g.id))).min(1),
    interests: z.array(z.enum(TAXONOMY.interests.map((i) => i.id))).default([]),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
    timeToResult: plainText(3, 40),
    steps: z
      .array(
        z
          .object({
            title: plainText(3, 80),
            description: plainText(10, 400),
            capability: z.enum(capabilityIds),
            tools: z.array(z.string()).min(1).max(3),
            tip: plainText(5, 300).optional(),
          })
          .strict(),
      )
      .min(2)
      .max(8),
  })
  .strict();

export const weeklySchema = z
  .object({
    slug: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    number: z.number().int().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    title: plainText(5, 120),
    intro: plainText(10, 400),
    news: z
      .array(
        z
          .object({
            title: plainText(5, 200),
            url: httpsUrl,
            source: plainText(3, 80),
            points: z.number().int().min(0).optional(),
            discussion: httpsUrl.optional(),
          })
          .strict(),
      )
      .min(1)
      .max(12),
    tools: z.array(z.string()).max(12).default([]),
  })
  .strict();

export const WEEKLY_DIR = join(ROOT, 'src/data/weekly');

export const readTools = () =>
  readdirSync(TOOLS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ file: f, data: JSON.parse(readFileSync(join(TOOLS_DIR, f), 'utf8')) }));

export const slugify = (value) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');

export const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

const keywordMatchers = TAXONOMY.capabilities.map((c) => ({
  id: c.id,
  patterns: c.keywords.map((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')),
}));

/** Capabilities whose keywords appear in any of the given texts, ordered by number of hits. */
export const inferCapabilities = (texts) => {
  const hay = texts.filter(Boolean).map((t) => String(t).toLowerCase());
  return keywordMatchers
    .map(({ id, patterns }) => ({ id, hits: patterns.reduce((n, p) => n + hay.filter((t) => p.test(t)).length, 0) }))
    .filter((m) => m.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((m) => m.id);
};

// ---------- Audiences, India notes and prompts (D20) ----------
// Hand-edited lists that point at tools, pipelines and capabilities that exist; validate-catalog.mjs checks the
// links. No prices live here: a rupee price is only ever read from a tool's offer, where the vendor lists INR.
export const AUDIENCES_FILE = join(ROOT, 'src/data/audiences.json');
export const INDIA_FILE = join(ROOT, 'src/data/india.json');
export const PROMPTS_FILE = join(ROOT, 'src/data/prompts.json');

const idSlug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const capabilityId = z.string().refine((c) => capabilityIds.includes(c), 'must be a capability id from taxonomy.json');
/** Prices come only from checked offers, so free text may not carry one. */
const noPrice = (min, max) =>
  plainText(min, max).refine((s) => !/[₹$€£]|\b(?:INR|Rs\.?|USD|rupees?)\s*\d/i.test(s), 'must not state a price; prices come from offers');

export const audiencesSchema = z
  .array(
    z
      .object({
        id: idSlug,
        /** Who it is for, as a plural noun: "Teachers". */
        label: plainText(3, 40),
        /** Why these picks: plain words, no prices. */
        intro: noPrice(60, 400),
        capabilities: z.array(capabilityId).min(1).max(6),
        tools: z.array(idSlug).min(5).max(12),
        pipelines: z.array(idSlug).max(4),
        prompts: z.array(idSlug).max(6),
      })
      .strict(),
  )
  .min(1)
  .max(20);

export const indiaSchema = z
  .object({
    intro: noPrice(60, 500),
    tools: z
      .array(z.object({ slug: idSlug, note: noPrice(20, 240) }).strict())
      .min(1)
      .max(30),
  })
  .strict();

export const promptsSchema = z
  .array(
    z
      .object({
        id: idSlug,
        title: plainText(5, 80),
        capability: capabilityId,
        /** Copy-paste text; [square brackets] mark what to fill in. */
        prompt: plainText(40, 800),
        tools: z.array(idSlug).min(1).max(4),
        pipeline: idSlug.optional(),
      })
      .strict(),
  )
  .min(1)
  .max(100);
