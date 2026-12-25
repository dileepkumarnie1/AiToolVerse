import cronstrue from 'cronstrue';
import { ToolboxError } from './errors.ts';

/**
 * Cron expression explainer (D22 batch 9). Reads the five-field schedule of Unix cron (minute, hour, day of month,
 * month, day of week) as Vixie cron and cronie do: names like MON and JAN, 0 or 7 for Sunday, and when both the day
 * of month and the day of week are limited, a day matching either one runs. The plain-English sentence comes from
 * cronstrue (MIT); the check and the next run times are worked out here, so they follow those cron rules exactly.
 */

export interface CronField {
  name: string;
  min: number;
  max: number;
  names?: string[];
}

export const CRON_FIELDS: readonly CronField[] = [
  { name: 'minute', min: 0, max: 59 },
  { name: 'hour', min: 0, max: 23 },
  { name: 'day of month', min: 1, max: 31 },
  { name: 'month', min: 1, max: 12, names: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'] },
  { name: 'day of week', min: 0, max: 7, names: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
];

const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

export interface CronSchedule {
  /** The five fields as typed (a macro is replaced by what it stands for). */
  fields: string[];
  minutes: Set<number>;
  hours: Set<number>;
  days: Set<number>;
  months: Set<number>;
  /** 0 to 6, Sunday first (7 is read as 0). */
  weekdays: Set<number>;
  /** True when the field starts with *: then only the other day field limits the days. */
  anyDay: boolean;
  anyWeekday: boolean;
}

function readNumber(part: string, f: CronField): number {
  const lower = part.toLowerCase();
  const named = f.names?.indexOf(lower) ?? -1;
  if (named !== -1) return named + (f.name === 'month' ? 1 : 0);
  if (!/^\d{1,2}$/.test(part)) throw new ToolboxError('bad-pattern', `"${part}" is not a valid ${f.name}.${f.names ? ` Use a number or a name like ${f.names[1].toUpperCase()}.` : ''}`);
  const n = Number(part);
  if (n < f.min || n > f.max) throw new ToolboxError('bad-pattern', `${f.name[0].toUpperCase()}${f.name.slice(1)} ${n} is out of range: use ${f.min} to ${f.max}.`);
  return n;
}

function readField(text: string, f: CronField): Set<number> {
  const out = new Set<number>();
  for (const item of text.split(',')) {
    if (!item) throw new ToolboxError('bad-pattern', `The ${f.name} field has an empty item between commas.`);
    const [range, stepText, extra] = item.split('/');
    if (extra !== undefined) throw new ToolboxError('bad-pattern', `"${item}" has more than one "/".`);
    let step = 1;
    if (stepText !== undefined) {
      if (!/^\d{1,3}$/.test(stepText) || Number(stepText) === 0) throw new ToolboxError('bad-pattern', `"/${stepText}" in the ${f.name} field must be a whole number above 0.`);
      step = Number(stepText);
    }
    let lo: number;
    let hi: number;
    if (range === '*') {
      lo = f.min;
      hi = f.name === 'day of week' ? 6 : f.max;
    } else if (range.includes('-')) {
      const [a, b, more] = range.split('-');
      if (more !== undefined || !a || !b) throw new ToolboxError('bad-pattern', `"${range}" is not a valid range in the ${f.name} field.`);
      lo = readNumber(a, f);
      hi = readNumber(b, f);
      if (f.name === 'day of week' && hi === 0 && lo > 0) hi = 7; // MON-SUN: Sunday at the end of the week
      if (lo > hi) throw new ToolboxError('bad-pattern', `The range ${range} in the ${f.name} field runs backwards. Write it as two parts, like ${b}-${f.max},${f.min}-${a}.`);
    } else {
      lo = readNumber(range, f);
      // "5/15" means from 5 to the end, every 15, as cronie reads it.
      hi = stepText !== undefined ? (f.name === 'day of week' ? 6 : f.max) : lo;
    }
    for (let v = lo; v <= hi; v += step) out.add(f.name === 'day of week' && v === 7 ? 0 : v);
  }
  return out;
}

/** Checks a cron expression and reads it into sets of allowed values. */
export function parseCron(input: string): CronSchedule {
  const text = input.trim().replace(/\s+/g, ' ');
  if (!text) throw new ToolboxError('empty', 'Type a cron expression first, like */15 * * * *.');
  if (text.length > 200) throw new ToolboxError('too-long', 'That is too long for a cron expression.');
  let expr = text;
  if (text.startsWith('@')) {
    const macro = MACROS[text.toLowerCase()];
    if (text.toLowerCase() === '@reboot') throw new ToolboxError('unsupported', '@reboot runs once when the computer starts, so it has no times to show.');
    if (!macro) throw new ToolboxError('bad-pattern', `${text} is not a cron shortcut. Try @hourly, @daily, @weekly, @monthly or @yearly.`);
    expr = macro;
  }
  const fields = expr.split(' ');
  if (fields.length === 6 || fields.length === 7)
    throw new ToolboxError('unsupported', `That has ${fields.length} fields. This reads the 5 fields of Unix cron (minute, hour, day of month, month, day of week). Quartz and some schedulers add seconds or a year; remove those.`);
  if (fields.length !== 5) throw new ToolboxError('bad-pattern', `A cron expression has 5 fields: minute, hour, day of month, month and day of week. This has ${fields.length}.`);
  const sets = fields.map((f, i) => readField(f, CRON_FIELDS[i]));
  return {
    fields,
    minutes: sets[0],
    hours: sets[1],
    days: sets[2],
    months: sets[3],
    weekdays: sets[4],
    anyDay: fields[2].startsWith('*'),
    anyWeekday: fields[4].startsWith('*'),
  };
}

/** Says the schedule in plain English, with times on a 24-hour clock. */
export function describeCron(input: string): string {
  const s = parseCron(input);
  return cronstrue.toString(s.fields.join(' '), { use24HourTimeFormat: true, verbose: false });
}

/** True when cron would run on this calendar day. */
function dayMatches(s: CronSchedule, day: number, weekday: number): boolean {
  const d = s.days.has(day);
  const w = s.weekdays.has(weekday);
  if (s.anyDay && s.anyWeekday) return true;
  if (s.anyDay) return w;
  if (s.anyWeekday) return d;
  return d || w;
}

/**
 * The next `count` run times after `from`, on the visitor's clock ('local') or in UTC. Looks at most about 5 years
 * ahead, so a schedule like 30 February ends with no runs instead of searching for ever. A local time that a clock
 * change skips is left out, as it does not happen that day.
 */
export function nextCronRuns(s: CronSchedule, from: Date, count: number, zone: 'local' | 'utc'): Date[] {
  const utc = zone === 'utc';
  const make = (y: number, mo: number, d: number, h = 0, mi = 0) => (utc ? new Date(Date.UTC(y, mo, d, h, mi)) : new Date(y, mo, d, h, mi));
  const parts = (t: Date) =>
    utc
      ? { y: t.getUTCFullYear(), mo: t.getUTCMonth(), d: t.getUTCDate(), wd: t.getUTCDay(), h: t.getUTCHours(), mi: t.getUTCMinutes() }
      : { y: t.getFullYear(), mo: t.getMonth(), d: t.getDate(), wd: t.getDay(), h: t.getHours(), mi: t.getMinutes() };
  const hours = [...s.hours].sort((a, b) => a - b);
  const minutes = [...s.minutes].sort((a, b) => a - b);
  const out: Date[] = [];
  const start = parts(from);
  for (let i = 0; i < 366 * 5 + 2 && out.length < count; i++) {
    const dayStart = make(start.y, start.mo, start.d + i);
    const p = parts(dayStart);
    if (!s.months.has(p.mo + 1) || !dayMatches(s, p.d, p.wd)) continue;
    for (const h of hours) {
      for (const mi of minutes) {
        const t = make(p.y, p.mo, p.d, h, mi);
        if (t.getTime() <= from.getTime()) continue;
        const q = parts(t);
        if (q.h !== h || q.mi !== mi || q.d !== p.d) continue; // skipped by a clock change
        out.push(t);
        if (out.length >= count) return out;
      }
    }
  }
  return out;
}
