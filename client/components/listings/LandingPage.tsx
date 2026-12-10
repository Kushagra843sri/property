import Link from 'next/link';
import { PropertyCard } from '@/components/listings/PropertyCard';
import { LinkButton } from '@/components/ui/Button';
import { buildQuery, serverGet } from '@/lib/api';
import { CITIES, KINDS, landingHeading, landingPath, type City, type Kind } from '@/lib/landing';
import { SITE } from '@/lib/site';
import type { Property } from '@/lib/types';

const LIMIT = 12;

/** Available listings for a city (and optional kind). Never throws: an API failure reads as empty. */
export async function loadLanding(city: City, kind?: Kind) {
  const query = buildQuery({
    city: city.apiCity,
    status: 'available',
    limit: LIMIT,
    ...(kind && { type: kind.type, ...('purpose' in kind && { purpose: kind.purpose }) }),
  });
  try {
    const res = await serverGet<Property[]>(`/properties${query}`, 300);
    return { items: res.data, total: res.meta?.total ?? res.data.length };
  } catch {
    return { items: [] as Property[], total: 0 };
  }
}

export async function LandingPage({ city, kind }: { city: City; kind?: Kind }) {
  const { items, total } = await loadLanding(city, kind);
  const heading = landingHeading(city, kind);
  const what = kind ? kind.label.toLowerCase() : 'properties';
  const localities = [...new Set(items.map((p) => p.address.locality).filter(Boolean))].slice(0, 8);

  return (
    <div className="container-page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:underline">
          Home
        </Link>{' '}
        /{' '}
        {kind ? (
          <>
            <Link href={landingPath(city)} className="hover:underline">
              {city.name}
            </Link>{' '}
            / <span aria-current="page">{kind.label}</span>
          </>
        ) : (
          <span aria-current="page">{city.name}</span>
        )}
      </nav>

      <h1 className="text-[length:var(--text-3xl)]">{heading}</h1>
      <p className="mt-3 max-w-[var(--measure)] text-muted">
        {total > 0
          ? `${SITE.name} has ${total} ${what} available in ${city.name} right now${
              localities.length ? `, including ${localities.join(', ')}` : ''
            }. Call or WhatsApp us on ${SITE.phone} and we will arrange a visit.`
          : `We have no ${what} listed in ${city.name} at this moment. Tell us what you need and we will find it for you.`}
      </p>

      {items.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <PropertyCard key={p.id} property={p} index={i} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-line bg-raised p-10 text-center">
          <LinkButton href="/contact">Tell us what you need</LinkButton>
        </div>
      )}

      {total > LIMIT && (
        <div className="mt-8">
          <LinkButton href={`/listings?q=${encodeURIComponent(city.name)}`} variant="secondary">
            See all {total} in {city.name}
          </LinkButton>
        </div>
      )}

      {/* Internal links: spread authority across the landing pages and help people refine. */}
      <section aria-labelledby="more" className="mt-14">
        <h2 id="more" className="mb-3 text-[length:var(--text-xl)]">
          {kind ? `More in ${city.name}` : `Browse ${city.name} by type`}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {KINDS.filter((k) => k !== kind).map((k) => (
            <li key={k.slug}>
              <Link
                href={landingPath(city, k)}
                className="inline-flex min-h-11 items-center rounded-full border border-line px-4 hover:bg-raised"
              >
                {k.label} in {city.name}
              </Link>
            </li>
          ))}
          {CITIES.filter((c) => c !== city).map((c) => (
            <li key={c.slug}>
              <Link
                href={landingPath(c, kind)}
                className="inline-flex min-h-11 items-center rounded-full border border-line px-4 hover:bg-raised"
              >
                {landingHeading(c, kind)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
