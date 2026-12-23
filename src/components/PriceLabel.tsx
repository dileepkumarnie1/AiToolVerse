import { priceView, type PriceInput } from '../lib/priceView';
import { pageDate } from '../lib/offer';
import { longDate } from '../lib/labels';

/**
 * U05: a tool's price in a few words, the same everywhere. A tick marks a label from a current, checked offer
 * (its date for screen readers and on hover); a catalog label stands alone.
 */
export default function PriceLabel({ tool, from = false }: { tool: PriceInput; from?: boolean }) {
  const v = priceView(tool, pageDate());
  const text = from && v.from ? `${v.label}, ${v.from}` : v.label;
  if (!v.verified) return <span>{text}</span>;
  return (
    <span className="price-checked" title={`Checked on ${longDate(v.checked!)}`}>
      {text}
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
      <span className="sr-only">, checked on {longDate(v.checked!)}</span>
    </span>
  );
}
