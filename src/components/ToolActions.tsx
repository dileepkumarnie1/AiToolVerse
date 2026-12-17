// U04: the Save and Compare buttons on tool cards, rows and pages. They are plain markup: one page script
// (src/scripts/cards.ts) handles every click and keeps their aria-pressed state in step with the shared stores,
// so a page with hundreds of cards hydrates nothing per card. Without JavaScript they are hidden (.js-only);
// the card's own link still works.

interface Props {
  slug: string;
  name: string;
  /** "card": small icon-and-label buttons for cards and rows. "page": full buttons for a tool page. */
  size?: 'card' | 'page';
  /** Leave out Save where the page already has its own Save button. */
  save?: boolean;
}

const HEART = 'M12 21s-7-4.35-9.5-8.5C.9 9.6 2.6 5.5 6.5 5.5c2.1 0 3.5 1.2 5.5 3.3 2-2.1 3.4-3.3 5.5-3.3 3.9 0 5.6 4.1 4 7-2.5 4.15-9.5 8.5-9.5 8.5Z';

export function CompareToggle({ slug, name, size = 'card' }: Omit<Props, 'save'>) {
  return (
    <button type="button" className={`${size === 'page' ? 'btn-secondary' : 'tool-act'} js-only`} data-compare-tool={slug} data-tool-name={name}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="tool-act-icon" fill="none" stroke="currentColor" strokeWidth="2">
        <path className="act-off" d="M4 6h10M4 12h7M4 18h10M18 9v6M15 12h6" />
        <path className="act-on" d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
      <span className="act-off">Compare</span>
      <span className="act-on">Comparing</span>
      <span className="sr-only"> {name}</span>
    </button>
  );
}

export function SaveToggle({ slug, name, size = 'card' }: Omit<Props, 'save'>) {
  return (
    <button type="button" className={`${size === 'page' ? 'btn-secondary' : 'tool-act'} tool-act-save js-only`} data-save-tool={slug} data-tool-name={name}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="tool-act-icon" stroke="currentColor" strokeWidth="2">
        <path d={HEART} />
      </svg>
      <span className="act-off">Save</span>
      <span className="act-on">Saved</span>
      <span className="sr-only"> {name}</span>
    </button>
  );
}

/** Save and Compare side by side, outside the card's link. */
export default function ToolActions({ slug, name, size = 'card', save = true }: Props) {
  return (
    <div className="tool-acts">
      {save && <SaveToggle slug={slug} name={name} size={size} />}
      <CompareToggle slug={slug} name={name} size={size} />
    </div>
  );
}
