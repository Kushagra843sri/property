import type { Metadata } from 'next';
import { loadLanding } from '@/components/listings/LandingPage';
import { landingHeading, landingPath, type Kind, type Place } from '@/lib/landing';
import { SITE } from '@/lib/site';

/** Metadata for a landing page; empty pages are kept out of the index (thin content). */
export async function landingMetadata(place: Place, kind?: Kind): Promise<Metadata> {
  const { total } = await loadLanding(place, kind);
  const heading = landingHeading(place, kind);
  const description = `${heading}: browse current listings from ${SITE.name}. Call ${SITE.phone} or WhatsApp us to arrange a visit.`;
  return {
    title: heading,
    description,
    alternates: { canonical: landingPath(place, kind) },
    openGraph: {
      title: heading,
      description,
      type: 'website',
      siteName: SITE.name,
      locale: 'en_IN',
      url: landingPath(place, kind),
    },
    robots: total === 0 ? { index: false, follow: true } : undefined,
  };
}
