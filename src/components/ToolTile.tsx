import ToolAvatar from './ToolAvatar';
import { PRICING_LABEL, isNew } from '../lib/labels';
import type { ToolIndexEntry } from '../lib/types';

interface Props {
  tool: Pick<ToolIndexEntry, 'slug' | 'name' | 'tagline' | 'pricing' | 'addedAt' | 'logo'>;
  capabilityLabel?: string;
  reason?: string;
}

/** A tool card: logo, name, what it is for, one line of tagline, and the price as plain text. */
export default function ToolTile({ tool, capabilityLabel, reason }: Props) {
  const meta = [capabilityLabel, PRICING_LABEL[tool.pricing]].filter(Boolean).join(', ');
  return (
    <a href={`/tools/${tool.slug}/`} className="card card-hover group flex h-full flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <ToolAvatar slug={tool.slug} name={tool.name} logo={tool.logo} />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-baseline gap-2 font-semibold text-(--text-strong)">
            <span className="truncate group-hover:underline">{tool.name}</span>
            {isNew(tool.addedAt) && <span className="shrink-0 text-xs font-medium text-(--accent-ink)">New</span>}
          </h3>
          <p className="mt-0.5 text-xs muted">{meta}</p>
        </div>
      </div>
      <p className="line-clamp-2 text-sm leading-relaxed text-(--text)">{tool.tagline}</p>
      {reason && <p className="mt-auto text-xs font-medium text-(--accent-ink)">{reason}</p>}
    </a>
  );
}
