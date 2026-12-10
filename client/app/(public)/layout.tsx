import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { StickyContact } from '@/components/layout/StickyContact';
import { JsonLd } from '@/components/seo/JsonLd';
import { CITIES } from '@/lib/landing';
import { SITE } from '@/lib/site';

// No postalAddress: the street address has not been supplied yet (see SITE.mapUrl).
const business = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': `${SITE.url}/#business`,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/brand/logo.jpg`,
  image: `${SITE.url}/brand/logo.jpg`,
  telephone: SITE.phones.map((p) => p.display),
  email: SITE.email,
  areaServed: CITIES.map((c) => ({ '@type': 'City', name: c.name })),
  sameAs: [SITE.instagram.url],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '09:00',
      closes: '21:00',
    },
  ],
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={business} />
      <Header />
      <main id="main" className="min-h-[60dvh]">
        {children}
      </main>
      <Footer />
      <StickyContact />
    </>
  );
}
