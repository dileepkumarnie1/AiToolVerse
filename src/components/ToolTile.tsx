import ToolAvatar from './ToolAvatar';
import ToolActions from './ToolActions';
import { PRICING_LABEL, isNew } from '../lib/labels';
import type { ToolIndexEntry } from '../lib/types';

interface Props {
  tool: Pick<ToolIndexEntry, 'slug' | 'name' | 'tagline' | 'pricing' | 'addedAt' | 'logo'>;
  capabilityLabel?: string;
  reason?: string;
  /** One thing to know before choosing it, when the page has a checked one. */
  limitation?: string;
}

/**
 * A tool card: logo, name (the link to the tool page), what it is for, the price as plain text, one line of
 * tagline, and Save and Compare beside the link, never inside it. The link's hit area covers the card
 * (.tile-link::after), and the buttons sit above it.
 */
export default function ToolTile({ tool, capabilityLabel, reason, limitation }: Props) {
  const meta = [capabilityLabel, PRICING_LABEL[tool.pricing]].filter(Boolean).join(', ');
  return (
    <article className="card card-hover tool-tile group flex h-full flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <ToolAvatar slug={tool.slug} name={tool.name} logo={tool.logo} />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-baseline gap-2 font-semibold text-(--text-strong)">
            <a href={`/tools/${tool.slug}/`} className="tile-link truncate group-hover:underline">
              {tool.name}
            </a>
            {isNew(tool.addedAt) && <span className="shrink-0 text-xs font-medium text-(--accent-ink)">New</span>}
          </h3>
          <p className="mt-0.5 text-xs muted">{meta}</p>
        </div>
      </div>
      <p className="line-clamp-2 text-sm leading-relaxed text-(--text)">{tool.tagline}</p>
      {limitation && <p className="text-xs muted">{limitation}</p>}
      {reason && <p className="text-xs font-medium text-(--accent-ink)">{reason}</p>}
      <div className="mt-auto pt-1">
        <ToolActions slug={tool.slug} name={tool.name} />
      </div>
    </article>
  );
}
