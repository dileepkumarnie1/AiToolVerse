/**
 * Share a link: the phone's share sheet on touch devices, otherwise copy it to the clipboard.
 * Desktop share sheets are clumsy, so a copied link is the better default there.
 */
export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareLink(url: string, title: string): Promise<ShareResult> {
  const absolute = new URL(url, location.origin).href;
  if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, url: absolute });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(absolute);
    return 'copied';
  } catch {
    return 'failed';
  }
}
