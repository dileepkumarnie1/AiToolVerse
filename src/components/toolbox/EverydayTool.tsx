import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ageOn,
  allZones,
  between,
  COMMON_ZONES,
  convertUnits,
  currentZone,
  isoDay,
  longDay,
  momentIn,
  parseDay,
  parseTimeOfDay,
  percent,
  readNumber,
  readZones,
  shiftDay,
  showNumber,
  spanText,
  UNIT_KINDS,
  unitKind,
  wallTimeIn,
  zoneLabel,
  type Day,
  type PercentMode,
} from '../../lib/toolbox/everyday';
import { CodeBlock, messageOf } from './shared';

/**
 * Everyday calculators (D22 batch 10): time zones, units, percentages, days between dates, age and adding days.
 * Everything is worked out as you type, in this tab; nothing is sent or saved. "Today" and the time zone are the
 * device's own, read after the page loads so the HTML never carries the build day.
 */
export type EverydayMode = 'time-zone-converter' | 'unit-converter' | 'percentage-calculator' | 'date-difference-calculator' | 'age-calculator' | 'date-calculator';

const localToday = (): string => {
  const n = new Date();
  return isoDay({ y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() });
};
/** Fills a date field with today once the page has loaded. */
function useToday(set: (v: string) => void) {
  useEffect(() => set(localToday()), []); // eslint-disable-line react-hooks/exhaustive-deps
}
/** Runs a calculation, turning a plain-message error into text. */
function attempt<T>(fn: () => T): { value: T | null; error: string } {
  try {
    return { value: fn(), error: '' };
  } catch (e) {
    return { value: null, error: messageOf(e) };
  }
}
const ErrorLine = ({ text }: { text: string }) =>
  text ? (
    <p className="tb-error" role="alert">
      {text}
    </p>
  ) : null;
function Stats({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="tb-stats" aria-live="polite">
      {rows.map(([label, value]) => (
        <div key={label} className="tb-stat">
          <dt className="text-xs muted">{label}</dt>
          <dd className="tb-stat-value">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
const n = (v: number) => v.toLocaleString('en');
const plural = (v: number, word: string) => `${n(v)} ${word}${v === 1 ? '' : 's'}`;
const DateField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="tb-field">
    <span className="text-sm">{label}</span>
    <input className="input" type="date" min="0001-01-01" max="9999-12-31" value={value} onChange={(e) => onChange(e.target.value)} />
  </label>
);

// ---- Time zones ----

function ZoneSelect({ id, label, value, onChange, zones }: { id: string; label: string; value: string; onChange: (v: string) => void; zones: string[] }) {
  return (
    <label className="tb-field" htmlFor={id}>
      <span className="text-sm">{label}</span>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {!COMMON_ZONES.includes(value) && !zones.includes(value) && <option value={value}>{zoneLabel(value)}</option>}
        <optgroup label="Common">
          {COMMON_ZONES.map((z) => (
            <option key={z} value={z}>
              {zoneLabel(z)}
            </option>
          ))}
        </optgroup>
        <optgroup label="All time zones">
          {zones.map((z) => (
            <option key={z} value={z}>
              {zoneLabel(z)}
            </option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}

function TimeZones() {
  const zones = useMemo(() => allZones(), []);
  const [from, setFrom] = useState('UTC');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [targets, setTargets] = useState<string[]>(['UTC', 'Asia/Kolkata', 'America/New_York', 'Europe/London']);
  const [adding, setAdding] = useState('Asia/Tokyo');
  const now = (zone: string) => {
    const w = wallTimeIn(zone, Date.now());
    setDate(isoDay(w));
    setTime(`${String(w.h).padStart(2, '0')}:${String(w.mi).padStart(2, '0')}`);
  };
  useEffect(() => {
    let here = 'UTC';
    try {
      here = currentZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    } catch {
      /* keep UTC */
    }
    setFrom(here);
    now(here);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const result = useMemo(
    () =>
      attempt(() => {
        if (!date) return null;
        const day = parseDay(date);
        const t = parseTimeOfDay(time);
        const m = momentIn(from, { ...day, ...t });
        return { repeated: m.repeated, rows: readZones(m.ms, targets, day) };
      }),
    [from, date, time, targets],
  );
  const rows = result.value?.rows ?? [];
  const shift = (d: number) => (d === 0 ? 'Same day' : d > 0 ? `${plural(d, 'day')} later` : `${plural(-d, 'day')} earlier`);

  return (
    <div className="tb-tool">
      <div className="tb-grid">
        <DateField label="Date" value={date} onChange={setDate} />
        <label className="tb-field">
          <span className="text-sm">Time</span>
          <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>
      <ZoneSelect id="tz-from" label="In this time zone" value={from} onChange={setFrom} zones={zones} />
      <div className="tb-actions">
        <button type="button" className="btn-secondary" onClick={() => now(from)}>
          Now
        </button>
      </div>
      <ErrorLine text={result.error} />
      {result.value?.repeated && <p className="text-sm muted">This time happens twice that day, because the clocks go back. The first one is shown.</p>}
      {rows.length > 0 && (
        <ul className="tb-zones" aria-live="polite">
          {rows.map((r) => (
            <li key={r.zone} className="tb-zone">
              <div>
                <p className="font-semibold">{r.label}</p>
                <p className="text-xs muted">
                  {r.offset} · {shift(r.dayShift)}
                </p>
              </div>
              <div className="tb-zone-time">
                <p className="tb-stat-value">{r.time}</p>
                <p className="text-xs muted">{r.date}</p>
              </div>
              <button type="button" className="btn-secondary tb-zone-remove" aria-label={`Remove ${r.label}`} onClick={() => setTargets(targets.filter((z) => z !== r.zone))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="tb-grid">
        <ZoneSelect id="tz-add" label="Add a time zone" value={adding} onChange={setAdding} zones={zones} />
        <div className="tb-actions self-end">
          <button type="button" className="btn-primary" disabled={targets.includes(adding) || targets.length >= 12} onClick={() => setTargets([...targets, adding])}>
            Add
          </button>
        </div>
      </div>
      {rows.length > 0 && <CodeBlock label="As text" text={rows.map((r) => `${r.label}: ${r.time}, ${r.date} (${r.offset})`).join('\n')} />}
    </div>
  );
}

// ---- Units ----

function Units() {
  const [kindId, setKindId] = useState('length');
  const kind = unitKind(kindId)!;
  const [fromId, setFromId] = useState('km');
  const [toId, setToId] = useState('mi');
  const [value, setValue] = useState('1');
  const pick = (id: string) => {
    const k = unitKind(id)!;
    setKindId(id);
    setFromId(k.pair[0]);
    setToId(k.pair[1]);
  };
  const result = useMemo(() => attempt(() => convertUnits(kindId, readNumber(value), fromId)), [kindId, value, fromId]);
  const from = kind.units.find((u) => u.id === fromId)!;
  const to = result.value?.find((r) => r.unit.id === toId);

  const select = (id: string, label: string, v: string, set: (v: string) => void) => (
    <label className="tb-field" htmlFor={id}>
      <span className="text-sm">{label}</span>
      <select id={id} className="input" value={v} onChange={(e) => set(e.target.value)}>
        {kind.units.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.symbol})
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="tb-tool">
      <fieldset className="tb-options">
        <legend className="tb-legend">Convert</legend>
        {UNIT_KINDS.map((k) => (
          <label key={k.id} className="tb-choice">
            <input type="radio" name="unit-kind" checked={k.id === kindId} onChange={() => pick(k.id)} />
            {k.name}
          </label>
        ))}
      </fieldset>
      <div className="tb-grid">
        <label className="tb-field">
          <span className="text-sm">Value</span>
          <input className="input" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        {select('unit-from', 'From', fromId, setFromId)}
      </div>
      <div className="tb-grid">
        {select('unit-to', 'To', toId, setToId)}
        <div className="tb-actions self-end">
          <button type="button" className="btn-secondary" onClick={() => (setFromId(toId), setToId(fromId))}>
            Swap
          </button>
        </div>
      </div>
      <ErrorLine text={result.error} />
      {to && (
        <p className="tb-answer" aria-live="polite">
          {value.trim()} {from.symbol} = {showNumber(to.value)} {to.unit.symbol}
        </p>
      )}
      {result.value && <CodeBlock label={`${from.name} in every ${kind.name.toLowerCase()} unit`} text={result.value.map((r) => `${showNumber(r.value)} ${r.unit.symbol}  (${r.unit.name})`).join('\n')} />}
    </div>
  );
}

// ---- Percentages ----

const QUESTIONS: { mode: PercentMode; label: string; a: string; b: string }[] = [
  { mode: 'of', label: 'What is X% of Y?', a: 'Percent (X)', b: 'Of the number (Y)' },
  { mode: 'what', label: 'X is what percent of Y?', a: 'The part (X)', b: 'The whole (Y)' },
  { mode: 'change', label: 'Percentage change from X to Y', a: 'From (X)', b: 'To (Y)' },
  { mode: 'increase', label: 'Add X% to Y', a: 'Percent (X)', b: 'To the number (Y)' },
  { mode: 'decrease', label: 'Take X% off Y', a: 'Percent (X)', b: 'From the number (Y)' },
];

function Percent() {
  const [mode, setMode] = useState<PercentMode>('of');
  const [a, setA] = useState('15');
  const [b, setB] = useState('200');
  const q = QUESTIONS.find((x) => x.mode === mode)!;
  const result = useMemo(() => attempt(() => percent(mode, readNumber(a, q.a), readNumber(b, q.b))), [mode, a, b, q]);
  return (
    <div className="tb-tool">
      <fieldset className="tb-options">
        <legend className="tb-legend">Question</legend>
        {QUESTIONS.map((x) => (
          <label key={x.mode} className="tb-choice">
            <input type="radio" name="percent-mode" checked={x.mode === mode} onChange={() => setMode(x.mode)} />
            {x.label}
          </label>
        ))}
      </fieldset>
      <div className="tb-grid">
        <label className="tb-field">
          <span className="text-sm">{q.a}</span>
          <input className="input" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} />
        </label>
        <label className="tb-field">
          <span className="text-sm">{q.b}</span>
          <input className="input" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} />
        </label>
      </div>
      <ErrorLine text={result.error} />
      {result.value && (
        <div aria-live="polite">
          <p className="tb-big-result">{showNumber(result.value.value)}{mode === 'what' || mode === 'change' ? '%' : ''}</p>
          <p className="tb-answer">{result.value.sentence}</p>
          <p className="text-sm muted">How: {result.value.working}</p>
        </div>
      )}
    </div>
  );
}

// ---- Dates ----

function DateDifference() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [includeEnd, setIncludeEnd] = useState(false);
  useToday(setFrom);
  const result = useMemo(() => attempt(() => (from && to ? between(parseDay(from, 'The start date'), parseDay(to, 'The end date'), includeEnd) : null)), [from, to, includeEnd]);
  const s = result.value;
  return (
    <div className="tb-tool">
      <div className="tb-grid">
        <DateField label="Start date" value={from} onChange={setFrom} />
        <DateField label="End date" value={to} onChange={setTo} />
      </div>
      <label className="tb-choice">
        <input type="checkbox" checked={includeEnd} onChange={(e) => setIncludeEnd(e.target.checked)} />
        Count the end day too
      </label>
      <ErrorLine text={result.error} />
      {s && (
        <>
          <p className="tb-answer" aria-live="polite">
            {spanText(s)}
            {s.backwards ? ' (the end date is before the start date)' : ''}
          </p>
          <Stats
            rows={[
              ['Days', n(s.totalDays)],
              ['Weeks', s.weekDays ? `${plural(s.weeks, 'week')}, ${plural(s.weekDays, 'day')}` : plural(s.weeks, 'week')],
              ['Months', n(s.totalMonths)],
              ['Working days', n(s.workingDays)],
            ]}
          />
        </>
      )}
      {!to && <p className="text-sm muted">Pick an end date to count the days.</p>}
    </div>
  );
}

function Age() {
  const [birth, setBirth] = useState('');
  const [on, setOn] = useState('');
  useToday(setOn);
  const result = useMemo(() => attempt(() => (birth && on ? ageOn(parseDay(birth, 'The birth date'), parseDay(on, 'The day to count to')) : null)), [birth, on]);
  const a = result.value;
  return (
    <div className="tb-tool">
      <div className="tb-grid">
        <DateField label="Birth date" value={birth} onChange={setBirth} />
        <DateField label="Age on (today unless you change it)" value={on} onChange={setOn} />
      </div>
      <ErrorLine text={result.error} />
      {a && (
        <>
          <p className="tb-big-result" aria-live="polite">
            {plural(a.years, 'year')}
          </p>
          <p className="tb-answer">{spanText(a)}</p>
          <Stats
            rows={[
              ['Days lived', n(a.totalDays)],
              ['Weeks', n(a.weeks)],
              ['Months', n(a.totalMonths)],
              ['Next birthday', a.daysToBirthday === 0 ? 'Today' : `In ${plural(a.daysToBirthday, 'day')}`],
            ]}
          />
          <p className="text-sm muted">{a.daysToBirthday === 0 ? `Happy birthday: ${n(a.turns)} today.` : `Turns ${n(a.turns)} on ${longDay(a.nextBirthday)}.`}</p>
        </>
      )}
      {!birth && <p className="text-sm muted">Pick a birth date to see the age.</p>}
    </div>
  );
}

function DateCalc() {
  const [start, setStart] = useState('');
  const [sign, setSign] = useState<1 | -1>(1);
  const [parts, setParts] = useState({ years: '0', months: '0', weeks: '0', days: '30' });
  const [workingDays, setWorkingDays] = useState(false);
  useToday(setStart);
  const whole = (v: string, what: string) => {
    const x = readNumber(v === '' ? '0' : v, what);
    return x;
  };
  const result = useMemo(
    () =>
      attempt(() => {
        if (!start) return null;
        const day = parseDay(start, 'The start date');
        const out: Day = shiftDay(day, { years: whole(parts.years, 'Years'), months: whole(parts.months, 'Months'), weeks: whole(parts.weeks, 'Weeks'), days: whole(parts.days, 'Days'), workingDays }, sign);
        return out;
      }),
    [start, sign, parts, workingDays],
  );
  const field = (key: keyof typeof parts, label: string) => (
    <label className="tb-field">
      <span className="text-sm">{label}</span>
      <input className="input" type="number" min={0} inputMode="numeric" value={parts[key]} onChange={(e) => setParts({ ...parts, [key]: e.target.value })} />
    </label>
  );
  return (
    <div className="tb-tool">
      <DateField label="Start date" value={start} onChange={setStart} />
      <fieldset className="tb-options">
        <legend className="tb-legend">Do</legend>
        <label className="tb-choice">
          <input type="radio" name="date-sign" checked={sign === 1} onChange={() => setSign(1)} />
          Add
        </label>
        <label className="tb-choice">
          <input type="radio" name="date-sign" checked={sign === -1} onChange={() => setSign(-1)} />
          Subtract
        </label>
      </fieldset>
      <div className="tb-grid">
        {field('years', 'Years')}
        {field('months', 'Months')}
        {field('weeks', 'Weeks')}
        {field('days', workingDays ? 'Working days' : 'Days')}
      </div>
      <label className="tb-choice">
        <input type="checkbox" checked={workingDays} onChange={(e) => setWorkingDays(e.target.checked)} />
        Count days as working days (Monday to Friday)
      </label>
      <ErrorLine text={result.error} />
      {result.value && (
        <div aria-live="polite">
          <p className="tb-answer">{longDay(result.value)}</p>
          <p className="text-sm muted">{isoDay(result.value)}</p>
        </div>
      )}
    </div>
  );
}

export default function EverydayTool({ mode }: { mode: EverydayMode }) {
  switch (mode) {
    case 'time-zone-converter':
      return <TimeZones />;
    case 'unit-converter':
      return <Units />;
    case 'percentage-calculator':
      return <Percent />;
    case 'date-difference-calculator':
      return <DateDifference />;
    case 'age-calculator':
      return <Age />;
    case 'date-calculator':
      return <DateCalc />;
  }
}
