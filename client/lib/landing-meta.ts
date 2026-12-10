import type { Metadata } from 'next';
import { loadLanding } from '@/components/listings/LandingPage';
import { landingHeading, landingPath, type City, type Kind } from '@/lib/landing';
import { SITE } from '@/lib/site';

/** Metadata for a landing page; empty pages are kept out of the index (thin content). */
export async function landingMetadata(city: City, kind?: Kind): Promise<Metadata> {
  const { total } = await loadLanding(city, kind);
  const heading = landingHeading(city, kind);
  const description = `${heading}: browse current listings from ${SITE.name}. Call ${SITE.phone} or WhatsApp us to arrange a visit.`;
  return {
    title: heading,
    description,
    alternates: { canonical: landingPath(city, kind) },
    openGraph: {
      title: heading,
      description,
      type: 'website',
      siteName: SITE.name,
      locale: 'en_IN',
      url: landingPath(city, kind),
    },
    robots: total === 0 ? { index: false, follow: true } : undefined,
  };
}
