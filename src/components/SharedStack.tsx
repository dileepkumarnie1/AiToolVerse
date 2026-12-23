import { useEffect, useState } from 'react';
import taxonomy from '../data/taxonomy.json';
import ToolTile from './ToolTile';
import { stackFromSearch } from '../lib/stackLink';
import type { ToolIndexEntry } from '../lib/types';

const capLabel = new Map(taxonomy.capabilities.map((c) => [c.id, c.label]));

/** A stack someone shared (/stack/?tools=…): the tools only, read from the catalog; nothing else was ever in the link. */
export default function SharedStack() {
  const [state, setState] = useState<{ tools: ToolIndexEntry[]; missing: number; extra: number } | 'empty' | 'error' | null>(null);

  useEffect(() => {
    const { slugs, extra } = stackFromSearch(window.location.search);
    if (!slugs.length) return setState('empty');
    fetch('/data/tools.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((all: ToolIndexEntry[]) => {
        const bySlug = new Map(all.map((t) => [t.slug, t]));
        const tools = slugs.flatMap((s) => bySlug.get(s) ?? []);
        setState(tools.length ? { tools, missing: slugs.length - tools.length, extra } : 'empty');
      })
      .catch(() => setState('error'));
  }, []);

  if (state === null) return <div className="h-64 animate-pulse rounded-2xl bg-(--paper-2)" aria-label="Loading" />;
  if (state === 'error') return <p className="card p-6" role="alert">Could not load the tools. Check your connection and refresh.</p>;
  if (state === 'empty')
    return (
      <div className="card p-8">
        <h1 className="heading-lg">This stack link has no tools we know</h1>
        <p className="mt-2 muted">It may have been cut off when it was copied, or the tools are no longer listed.</p>
        <a href="/start/" className="btn-primary mt-6">Make my own toolkit</a>
      </div>
    );

  const { tools, missing, extra } = state;
  const left = missing + extra;
  return (
    <div>
      <p className="eyebrow">Shared stack</p>
      <h1 className="heading-lg mt-2">A shared AI stack</h1>
      <p className="mt-2 muted">
        {tools.length} {tools.length === 1 ? 'tool' : 'tools'} someone uses. The link holds only these names, nothing about who shared it.
        {left > 0 && ` ${left} more ${left === 1 ? 'was' : 'were'} left out: no longer listed or past the limit.`}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {tools.length >= 2 && (
          <a href={`/compare/custom/?tools=${tools.slice(0, 4).map((t) => t.slug).join(',')}`} className="btn-secondary">
            Compare {Math.min(tools.length, 4) === tools.length ? 'them' : 'the first 4'}
          </a>
        )}
        <a href="/start/" className="btn-primary">Make my own toolkit</a>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <ToolTile key={t.slug} tool={t} capabilityLabel={capLabel.get(t.capabilities[0]) ?? t.capabilities[0]} />
        ))}
      </div>
    </div>
  );
}
