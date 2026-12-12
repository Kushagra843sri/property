import type { MetadataRoute } from 'next';
import { serverGet } from '@/lib/api';
import { loadLanding } from '@/components/listings/LandingPage';
import { KINDS, PLACES, landingPath } from '@/lib/landing';
import { SITE } from '@/lib/site';
import type { Property } from '@/lib/types';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/listings', '/about', '/contact', '/privacy', '/terms'].map((p) => ({
    url: `${SITE.url}${p}`,
  }));
  // Landing pages with no listings are noindex, so they stay out of the sitemap too.
  // Sequential on purpose: ~90 parallel calls could hit the API rate limit and drop pages silently.
  // A place with no listings has no listings of any kind, so its kinds are skipped.
  const landing: MetadataRoute.Sitemap = [];
  for (const place of PLACES) {
    if ((await loadLanding(place)).total === 0) continue;
    landing.push({ url: `${SITE.url}${landingPath(place)}` });
    for (const kind of KINDS) {
      if ((await loadLanding(place, kind)).total > 0) {
        landing.push({ url: `${SITE.url}${landingPath(place, kind)}` });
      }
    }
  }
  const listings: MetadataRoute.Sitemap = [];
  try {
    // Walk the (capped, 50 per page) list endpoint; stop after a sane number of pages.
    for (let page = 1; page <= 20; page++) {
      const res = await serverGet<Property[]>(`/properties?limit=50&page=${page}`, 3600);
      for (const p of res.data) {
        listings.push({
          url: `${SITE.url}/listings/${p.slug}`,
          ...((p.updatedAt ?? p.createdAt) ? { lastModified: p.updatedAt ?? p.createdAt } : {}),
        });
      }
      if (page >= (res.meta?.totalPages ?? 1)) break;
    }
  } catch {
    // API down at build/revalidate time: still serve the static pages.
  }
  return [...pages, ...landing, ...listings];
}
