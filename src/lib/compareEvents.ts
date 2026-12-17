// Events between the card buttons (src/scripts/cards.ts) and the Compare tray (CompareTray.tsx).
/** A pick did not fit: the tray already holds four. detail: { slug, name } */
export const COMPARE_FULL = 'atv-compare-full';
/** A pick was added. detail: { slug } */
export const COMPARE_ACK = 'atv-compare-ack';
