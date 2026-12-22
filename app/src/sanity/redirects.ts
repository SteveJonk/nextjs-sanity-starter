import type { Redirect } from 'next/dist/lib/load-custom-routes';
import { client } from './client';
import { REDIRECTS_QUERY } from './queries';

/**
 * Next drops a trailing slash before it matches redirects, so a source that
 * still has one would never match; on a destination it costs an extra hop.
 */
function toPath(url: string) {
  return url.startsWith('/') ? url.replace(/(.)\/$/, '$1') : url;
}

/** The studio's redirects in the shape `next.config.ts` wants. */
export async function getRedirects(): Promise<Redirect[]> {
  const redirects = await client.fetch(REDIRECTS_QUERY);

  return redirects.map(({ source, destination, statusCode }) => ({
    source: toPath(source),
    destination: toPath(destination),
    statusCode,
  }));
}
