// Events between the card buttons (src/scripts/cards.ts) and the Compare tray (CompareTray.tsx).
/** A pick did not fit: the tray already holds four. detail: { slug, name } */
export const COMPARE_FULL = 'atv-compare-full';
/** A pick was added. detail: { slug } */
export const COMPARE_ACK = 'atv-compare-ack';
/** After sign-in, the account and this browser held more than four picks together. detail: { dropped } */
export const COMPARE_MERGED = 'atv-compare-merged';

/** Items saved while signed out that did not fit the account's lists after sign-in; detail: how many. */
export const COLLECTIONS_DROPPED = 'atv-collections-dropped';
