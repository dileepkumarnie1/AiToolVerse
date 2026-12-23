/**
 * Sharing a stack (U08c): the link holds only public tool slugs the visitor ticked after a preview
 * (/stack/?tools=a,b), never a plan, seat count, price, date or anything about the account.
 */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** As many as a stack can hold (CAPS.stack in collections.ts). */
export const STACK_SHARE_MAX = 50;

export const stackPath = (slugs: string[]) => `/stack/?tools=${[...new Set(slugs)].slice(0, STACK_SHARE_MAX).join(',')}`;

/** The slugs in a shared link: well-formed, once each, in order, at most STACK_SHARE_MAX. `extra` counts what was cut. */
export const stackFromSearch = (search: string): { slugs: string[]; extra: number } => {
  const raw = (new URLSearchParams(search).get('tools') ?? '').split(',').filter((s) => s.length <= 60 && SLUG.test(s));
  const unique = [...new Set(raw)];
  return { slugs: unique.slice(0, STACK_SHARE_MAX), extra: Math.max(0, unique.length - STACK_SHARE_MAX) };
};
