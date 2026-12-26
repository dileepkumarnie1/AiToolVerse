// D22 batch 10: everyday calculators. Pure (scripts/toolbox-test.mjs runs it); the islands only read the form and
// pass "today" and the visitor's time zone in. Dates are plain calendar days (no clock, no time zone), counted on
// the Gregorian calendar. Time zones come from the browser's own time zone data (Intl). Nothing is sent or kept.
import { ToolboxError } from './errors.ts';

// ---- Calendar days ----

/** A calendar day. Months are 1–12. */
export interface Day {
  y: number;
  m: number;
  d: number;
}
export const YEAR_MIN = 1;
export const YEAR_MAX = 9999;
const DAY_MS = 86_400_000;

export const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInMonth = (y: number, m: number) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/** Days since 1970-01-01 (negative before). Works for years 1–9999 (Date.UTC alone maps years below 100 to 19xx). */
export function dayNumber(day: Day): number {
  const t = new Date(0);
  t.setUTCFullYear(day.y, day.m - 1, day.d);
  return Math.round(t.getTime() / DAY_MS);
}
export function fromDayNumber(n: number): Day {
  const t = new Date(n * DAY_MS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
/** 0 = Sunday … 6 = Saturday. */
export const weekday = (day: Day) => (((dayNumber(day) + 4) % 7) + 7) % 7;
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const inRange = (y: number) => Number.isInteger(y) && y >= YEAR_MIN && y <= YEAR_MAX;

/** Reads YYYY-MM-DD, as a date field gives it. */
export function parseDay(text: string, what = 'The date'): Day {
  const m = /^\s*(\d{1,4})-(\d{1,2})-(\d{1,2})\s*$/.exec(text);
  if (!m) throw new ToolboxError('bad-input', `${what} is missing or not a date.`);
  const day = { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  if (!inRange(day.y)) throw new ToolboxError('bad-input', `${what} must be between the years ${YEAR_MIN} and ${YEAR_MAX}.`);
  if (day.m < 1 || day.m > 12 || day.d < 1 || day.d > daysInMonth(day.y, day.m)) throw new ToolboxError('bad-input', `${what} does not exist.`);
  return day;
}
export const isoDay = (day: Day) => `${String(day.y).padStart(4, '0')}-${String(day.m).padStart(2, '0')}-${String(day.d).padStart(2, '0')}`;
/** "Friday, 25 December 2026". */
export const longDay = (day: Day) => `${WEEKDAYS[weekday(day)]}, ${day.d} ${MONTHS[day.m - 1]} ${day.y}`;

/** Adds whole months; a day past the end of the new month becomes its last day (31 January + 1 month = 28 or 29 February). */
export function addMonths(day: Day, months: number): Day {
  const total = day.y * 12 + (day.m - 1) + months;
  const y = Math.floor(total / 12);
  const m = total - y * 12 + 1;
  if (!inRange(y)) throw new ToolboxError('bad-range', `The result is outside the years ${YEAR_MIN} to ${YEAR_MAX}.`);
  return { y, m, d: Math.min(day.d, daysInMonth(y, m)) };
}
export function addDays(day: Day, days: number): Day {
  const out = fromDayNumber(dayNumber(day) + days);
  if (!inRange(out.y)) throw new ToolboxError('bad-range', `The result is outside the years ${YEAR_MIN} to ${YEAR_MAX}.`);
  return out;
}
/** Moves by weekdays (Monday to Friday) only. A weekend start counts from the next or previous weekday. */
export function addBusinessDays(day: Day, days: number): Day {
  if (Math.abs(days) > 100_000) throw new ToolboxError('too-many', 'Use at most 100,000 working days.');
  let n = dayNumber(day);
  const step = days < 0 ? -1 : 1;
  for (let left = Math.abs(days); left > 0; ) {
    n += step;
    const w = (((n + 4) % 7) + 7) % 7;
    if (w !== 0 && w !== 6) left--;
  }
  return addDays(fromDayNumber(0), n);
}

export interface Span {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  weeks: number;
  /** Days left over after whole weeks. */
  weekDays: number;
  totalMonths: number;
  /** Monday to Friday in the span. */
  workingDays: number;
  /** True when the second date is before the first; the numbers are then for the span the other way round. */
  backwards: boolean;
}

/** Weekdays in [a, b): Monday to Friday, counted on day numbers. */
function weekdaysBetween(a: number, b: number): number {
  const days = b - a;
  const full = Math.floor(days / 7);
  let count = full * 5;
  for (let n = a + full * 7; n < b; n++) {
    const w = (((n + 4) % 7) + 7) % 7;
    if (w !== 0 && w !== 6) count++;
  }
  return count;
}

/**
 * The span from one day to another, as years, months and days and as totals. Whole months are counted the way
 * a calendar does, with a day past the end of a month standing for its last day: 31 January to 28 February is one
 * month. With includeEnd, the last day counts too (a span of one day becomes two).
 */
export function between(from: Day, to: Day, includeEnd = false): Span {
  let a = from;
  let b = to;
  const backwards = dayNumber(b) < dayNumber(a);
  if (backwards) [a, b] = [b, a];
  if (includeEnd) b = addDays(b, 1);
  let months = (b.y - a.y) * 12 + (b.m - a.m);
  if (dayNumber(addMonths(a, months)) > dayNumber(b)) months--;
  const anchor = addMonths(a, months);
  const days = dayNumber(b) - dayNumber(anchor);
  const totalDays = dayNumber(b) - dayNumber(a);
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    weekDays: totalDays % 7,
    totalMonths: months,
    workingDays: weekdaysBetween(dayNumber(a), dayNumber(b)),
    backwards,
  };
}

const plural = (n: number, word: string) => `${n.toLocaleString('en')} ${word}${n === 1 ? '' : 's'}`;
/** "2 years, 3 months and 4 days"; parts that are 0 are left out, unless all are. */
export function spanText(s: Pick<Span, 'years' | 'months' | 'days'>): string {
  const parts = [s.years && plural(s.years, 'year'), s.months && plural(s.months, 'month'), s.days && plural(s.days, 'day')].filter(Boolean) as string[];
  if (parts.length === 0) return '0 days';
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export interface Age extends Span {
  /** The next birthday on or after the "on" day. */
  nextBirthday: Day;
  daysToBirthday: number;
  /** The age they turn on the next birthday. */
  turns: number;
}

/** Age on a day. A 29 February birthday falls on 28 February in other years, the same rule as month counting. */
export function ageOn(birth: Day, on: Day): Age {
  if (dayNumber(on) < dayNumber(birth)) throw new ToolboxError('bad-range', 'The birth date is after the day to count to.');
  const span = between(birth, on);
  let turns = span.years;
  let next = addMonths(birth, turns * 12);
  if (dayNumber(next) < dayNumber(on)) {
    turns++;
    next = addMonths(birth, turns * 12);
  }
  return { ...span, nextBirthday: next, daysToBirthday: dayNumber(next) - dayNumber(on), turns };
}

export interface DateShift {
  years: number;
  months: number;
  weeks: number;
  days: number;
  /** Count days as working days (Monday to Friday) instead of calendar days. Weeks stay calendar weeks. */
  workingDays: boolean;
}
export const SHIFT_MAX = 100_000;

/** Adds (or, with a negative sign, subtracts) years and months first, then weeks and days. */
export function shiftDay(start: Day, shift: DateShift, sign: 1 | -1): Day {
  for (const [k, v] of Object.entries(shift)) {
    if (typeof v === 'number' && (!Number.isInteger(v) || v < 0 || v > SHIFT_MAX)) throw new ToolboxError('bad-input', `Use a whole number from 0 to ${SHIFT_MAX.toLocaleString('en')} for ${k}.`);
  }
  let day = addMonths(start, sign * (shift.years * 12 + shift.months));
  day = addDays(day, sign * shift.weeks * 7);
  return shift.workingDays ? addBusinessDays(day, sign * shift.days) : addDays(day, sign * shift.days);
}

// ---- Numbers ----

/** Reads a number typed by a person: commas as thousands separators, spaces and a trailing % are allowed. */
export function readNumber(text: string, what = 'The number'): number {
  const t = text.trim().replace(/%$/, '').replace(/[\s,_]/g, '');
  if (t === '' || !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) throw new ToolboxError('bad-input', `${what} is missing or not a number.`);
  const n = Number(t);
  if (!Number.isFinite(n)) throw new ToolboxError('bad-input', `${what} is too large.`);
  return n;
}

/** Up to 10 significant digits, no exponent for everyday sizes, trailing zeros dropped, thousands grouped. */
export function showNumber(n: number, digits = 10): string {
  if (!Number.isFinite(n)) return '–';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-9) return n.toPrecision(Math.min(digits, 6)).replace(/\.?0+e/, 'e');
  const fixed = Number(n.toPrecision(digits));
  return fixed.toLocaleString('en', { maximumFractionDigits: 12, useGrouping: true });
}

export type PercentMode = 'of' | 'what' | 'change' | 'increase' | 'decrease';
export interface PercentResult {
  value: number;
  /** The answer as a sentence, with the numbers in it. */
  sentence: string;
  /** How it was worked out. */
  working: string;
}
/** Drops float noise such as 55.00000000000001. */
const clean = (v: number) => (Number.isFinite(v) ? Number(v.toPrecision(12)) : v);

export function percent(mode: PercentMode, a: number, b: number): PercentResult {
  const s = showNumber;
  switch (mode) {
    case 'of': {
      const v = clean((a / 100) * b);
      return { value: v, sentence: `${s(a)}% of ${s(b)} is ${s(v)}.`, working: `${s(a)} ÷ 100 × ${s(b)} = ${s(v)}` };
    }
    case 'what': {
      if (b === 0) throw new ToolboxError('bad-range', 'The whole cannot be 0.');
      const v = clean((a / b) * 100);
      return { value: v, sentence: `${s(a)} is ${s(v)}% of ${s(b)}.`, working: `${s(a)} ÷ ${s(b)} × 100 = ${s(v)}%` };
    }
    case 'change': {
      if (a === 0) throw new ToolboxError('bad-range', 'A change from 0 has no percentage. Start from a number other than 0.');
      const v = clean(((b - a) / Math.abs(a)) * 100);
      const word = v > 0 ? 'an increase' : v < 0 ? 'a decrease' : 'no change';
      return { value: v, sentence: `From ${s(a)} to ${s(b)} is ${word}${v ? ` of ${s(Math.abs(v))}%` : ''}.`, working: `(${s(b)} − ${s(a)}) ÷ ${s(Math.abs(a))} × 100 = ${s(v)}%` };
    }
    case 'increase':
    case 'decrease': {
      const sign = mode === 'increase' ? 1 : -1;
      const v = clean(b * (1 + (sign * a) / 100));
      return { value: v, sentence: `${s(b)} ${mode === 'increase' ? 'plus' : 'minus'} ${s(a)}% is ${s(v)}.`, working: `${s(b)} × (1 ${sign > 0 ? '+' : '−'} ${s(a)} ÷ 100) = ${s(v)}` };
    }
  }
}

// ---- Units ----

export interface Unit {
  id: string;
  name: string;
  symbol: string;
  /** Size in the kind's base unit (metre, kilogram, litre, square metre, metre per second, byte, second). */
  factor: number;
}
export interface UnitKind {
  id: string;
  name: string;
  units: Unit[];
  /** The from and to units shown first. */
  pair: [string, string];
}
const u = (id: string, name: string, symbol: string, factor: number): Unit => ({ id, name, symbol, factor });
// Exact definitions: inch 0.0254 m, pound 0.45359237 kg, US gallon 231 cubic inches, UK gallon 4.54609 L.
const IN = 0.0254;
const LB = 0.45359237;
const US_GAL = 231 * IN ** 3 * 1000;
const UK_GAL = 4.54609;
export const UNIT_KINDS: UnitKind[] = [
  {
    id: 'length',
    pair: ['km', 'mi'],
    name: 'Length',
    units: [u('mm', 'millimetre', 'mm', 0.001), u('cm', 'centimetre', 'cm', 0.01), u('m', 'metre', 'm', 1), u('km', 'kilometre', 'km', 1000), u('in', 'inch', 'in', IN), u('ft', 'foot', 'ft', 12 * IN), u('yd', 'yard', 'yd', 36 * IN), u('mi', 'mile', 'mi', 63_360 * IN), u('nmi', 'nautical mile', 'nmi', 1852)],
  },
  {
    id: 'mass',
    pair: ['kg', 'lb'],
    name: 'Weight',
    units: [u('mg', 'milligram', 'mg', 1e-6), u('g', 'gram', 'g', 0.001), u('kg', 'kilogram', 'kg', 1), u('t', 'tonne', 't', 1000), u('oz', 'ounce', 'oz', LB / 16), u('lb', 'pound', 'lb', LB), u('st', 'stone', 'st', 14 * LB), u('ton-us', 'US ton', 'ton', 2000 * LB)],
  },
  { id: 'temperature', pair: ['c', 'f'], name: 'Temperature', units: [u('c', 'degree Celsius', '°C', 1), u('f', 'degree Fahrenheit', '°F', 1), u('k', 'kelvin', 'K', 1)] },
  {
    id: 'volume',
    pair: ['l', 'gal'],
    name: 'Volume',
    units: [
      u('ml', 'millilitre', 'mL', 0.001),
      u('l', 'litre', 'L', 1),
      u('m3', 'cubic metre', 'm³', 1000),
      u('tsp', 'US teaspoon', 'tsp', US_GAL / 768),
      u('tbsp', 'US tablespoon', 'tbsp', US_GAL / 256),
      u('floz', 'US fluid ounce', 'fl oz', US_GAL / 128),
      u('cup', 'US cup', 'cup', US_GAL / 16),
      u('pt', 'US pint', 'pt', US_GAL / 8),
      u('gal', 'US gallon', 'gal', US_GAL),
      u('uk-gal', 'UK gallon', 'UK gal', UK_GAL),
    ],
  },
  {
    id: 'area',
    pair: ['m2', 'ft2'],
    name: 'Area',
    units: [u('cm2', 'square centimetre', 'cm²', 1e-4), u('m2', 'square metre', 'm²', 1), u('ha', 'hectare', 'ha', 10_000), u('km2', 'square kilometre', 'km²', 1e6), u('ft2', 'square foot', 'sq ft', (12 * IN) ** 2), u('yd2', 'square yard', 'sq yd', (36 * IN) ** 2), u('acre', 'acre', 'ac', 4840 * (36 * IN) ** 2), u('mi2', 'square mile', 'sq mi', (63_360 * IN) ** 2)],
  },
  { id: 'speed', pair: ['kmh', 'mph'], name: 'Speed', units: [u('mps', 'metre per second', 'm/s', 1), u('kmh', 'kilometre per hour', 'km/h', 1000 / 3600), u('mph', 'mile per hour', 'mph', (63_360 * IN) / 3600), u('kn', 'knot', 'kn', 1852 / 3600)] },
  {
    id: 'data',
    pair: ['gb', 'gib'],
    name: 'File size',
    units: [u('b', 'byte', 'B', 1), u('kb', 'kilobyte (1,000)', 'kB', 1e3), u('mb', 'megabyte (1,000²)', 'MB', 1e6), u('gb', 'gigabyte (1,000³)', 'GB', 1e9), u('tb', 'terabyte (1,000⁴)', 'TB', 1e12), u('kib', 'kibibyte (1,024)', 'KiB', 1024), u('mib', 'mebibyte (1,024²)', 'MiB', 1024 ** 2), u('gib', 'gibibyte (1,024³)', 'GiB', 1024 ** 3), u('tib', 'tebibyte (1,024⁴)', 'TiB', 1024 ** 4)],
  },
  { id: 'time', pair: ['h', 'min'], name: 'Time', units: [u('s', 'second', 's', 1), u('min', 'minute', 'min', 60), u('h', 'hour', 'h', 3600), u('day', 'day', 'd', 86_400), u('wk', 'week', 'wk', 604_800), u('yr', 'year (365.25 days)', 'yr', 31_557_600)] },
];
export const unitKind = (id: string) => UNIT_KINDS.find((k) => k.id === id);

function toKelvin(v: number, unit: string): number {
  return unit === 'c' ? v + 273.15 : unit === 'f' ? ((v - 32) * 5) / 9 + 273.15 : v;
}
function fromKelvin(k: number, unit: string): number {
  return unit === 'c' ? k - 273.15 : unit === 'f' ? ((k - 273.15) * 9) / 5 + 32 : k;
}

/** Converts a value from one unit to every unit of the same kind. */
export function convertUnits(kindId: string, value: number, fromId: string): { unit: Unit; value: number }[] {
  const kind = unitKind(kindId);
  const from = kind?.units.find((x) => x.id === fromId);
  if (!kind || !from) throw new ToolboxError('bad-input', 'Pick a unit.');
  if (kind.id === 'temperature') {
    const k = toKelvin(value, from.id);
    if (k < -1e-9) throw new ToolboxError('bad-range', 'That is colder than absolute zero (−273.15 °C), which is not possible.');
    return kind.units.map((unit) => ({ unit, value: fromKelvin(k, unit.id) }));
  }
  const base = value * from.factor;
  return kind.units.map((unit) => ({ unit, value: unit.id === from.id ? value : base / unit.factor }));
}

// ---- Time zones ----

/** A short list for the picker; every zone the browser knows is offered too. */
export const COMMON_ZONES = ['UTC', 'Asia/Kolkata', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney'];

/** Old names some browsers still report, and the names cities use now. */
const RENAMED: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon',
  'Europe/Kiev': 'Europe/Kyiv',
  'Africa/Asmera': 'Africa/Asmara',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Pacific/Truk': 'Pacific/Chuuk',
  'Pacific/Ponape': 'Pacific/Pohnpei',
  'Etc/UTC': 'UTC',
  'Etc/GMT': 'UTC',
};
/** The current name of a zone. Only a name the browser knows is used, so an old browser keeps its own. */
export function currentZone(zone: string): string {
  const now = RENAMED[zone];
  if (!now) return zone;
  try {
    new Intl.DateTimeFormat('en', { timeZone: now });
    return now;
  } catch {
    return zone;
  }
}

/** Every IANA zone this browser knows, by its current name, sorted, without the common ones (listed first apart). */
export function allZones(): string[] {
  const list = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];
  return [...new Set(list.map(currentZone))].filter((z) => z !== 'UTC' && !COMMON_ZONES.includes(z)).sort();
}

/** "Kolkata (Asia)"; "UTC" stays as it is. */
export function zoneLabel(zone: string): string {
  const parts = zone.split('/');
  if (parts.length === 1) return zone;
  return `${parts[parts.length - 1].replace(/_/g, ' ')} (${parts.slice(0, -1).join(' / ').replace(/_/g, ' ')})`;
}

const formatters = new Map<string, Intl.DateTimeFormat>();
function partsIn(zone: string, ms: number): { y: number; m: number; d: number; h: number; mi: number } {
  let f = formatters.get(zone);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    } catch {
      throw new ToolboxError('bad-input', `This browser does not know the time zone "${zone}".`);
    }
    formatters.set(zone, f);
  }
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), h: Number(p.hour) % 24, mi: Number(p.minute) };
}
/** The zone's offset from UTC at that moment, in minutes (India: 330). */
export function zoneOffset(zone: string, ms: number): number {
  const p = partsIn(zone, ms);
  const asUtc = dayNumber(p) * DAY_MS + (p.h * 60 + p.mi) * 60_000;
  return Math.round((asUtc - Math.floor(ms / 60_000) * 60_000) / 60_000);
}
/** "UTC+5:30", "UTC−4", "UTC". */
export function offsetText(minutes: number): string {
  if (minutes === 0) return 'UTC';
  const sign = minutes > 0 ? '+' : '−';
  const a = Math.abs(minutes);
  return `UTC${sign}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`;
}

export interface WallTime extends Day {
  h: number;
  mi: number;
}
/** Reads HH:MM, as a time field gives it. */
export function parseTimeOfDay(text: string): { h: number; mi: number } {
  const m = /^\s*(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*$/.exec(text);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) throw new ToolboxError('bad-input', 'The time is missing or not a time.');
  return { h: Number(m[1]), mi: Number(m[2]) };
}

export interface ZoneMoment {
  /** The moment, in milliseconds since 1970 UTC. */
  ms: number;
  /** Set when the clock time happens twice in that zone (clocks went back); the earlier one is used. */
  repeated: boolean;
}

/**
 * The moment when a clock in `zone` shows that time. A time skipped when clocks go forward is refused; a time that
 * happens twice when clocks go back is taken as the first one, and marked.
 */
export function momentIn(zone: string, t: WallTime): ZoneMoment {
  const guess = dayNumber(t) * DAY_MS + (t.h * 60 + t.mi) * 60_000;
  const shows = (ms: number) => {
    const p = partsIn(zone, ms);
    return p.y === t.y && p.m === t.m && p.d === t.d && p.h === t.h && p.mi === t.mi;
  };
  const offsets = new Set<number>();
  for (const probe of [guess - DAY_MS, guess, guess + DAY_MS]) offsets.add(zoneOffset(zone, probe));
  const hits = [...offsets].map((o) => guess - o * 60_000).filter(shows).sort((a, b) => a - b);
  const unique = [...new Set(hits)];
  if (unique.length === 0) throw new ToolboxError('bad-range', `That time does not exist in ${zoneLabel(zone)}: the clocks jump forward past it that day.`);
  return { ms: unique[0], repeated: unique.length > 1 };
}

export interface ZoneReading {
  zone: string;
  label: string;
  /** "14:30". */
  time: string;
  day: Day;
  /** "Fri 25 Dec 2026". */
  date: string;
  offset: string;
  /** Calendar days ahead (+1) or behind (−1) of the day in the "from" zone. */
  dayShift: number;
}

/** What the clock shows in each zone at one moment. */
export function readZones(ms: number, zones: string[], fromDay: Day): ZoneReading[] {
  return zones.map((zone) => {
    const p = partsIn(zone, ms);
    const day = { y: p.y, m: p.m, d: p.d };
    return {
      zone,
      label: zoneLabel(zone),
      time: `${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')}`,
      day,
      date: `${WEEKDAYS[weekday(day)].slice(0, 3)} ${day.d} ${MONTHS[day.m - 1].slice(0, 3)} ${day.y}`,
      offset: offsetText(zoneOffset(zone, ms)),
      dayShift: dayNumber(day) - dayNumber(fromDay),
    };
  });
}

/** What a clock in `zone` shows at that moment (pages pass Date.now()). */
export function wallTimeIn(zone: string, ms: number): WallTime {
  const p = partsIn(zone, ms);
  return { y: p.y, m: p.m, d: p.d, h: p.h, mi: p.mi };
}
