import Link from 'next/link';
import { PropertyCard } from '@/components/listings/PropertyCard';
import { LinkButton } from '@/components/ui/Button';
import { buildQuery, serverGet } from '@/lib/api';
import {
  AREAS,
  CITIES,
  KINDS,
  isArea,
  landingHeading,
  landingPath,
  type Kind,
  type Place,
} from '@/lib/landing';
import { SITE } from '@/lib/site';
import type { Property } from '@/lib/types';

const LIMIT = 12;
const chip =
  'inline-flex min-h-11 items-center rounded-full border border-line px-4 hover:bg-raised';

/** Available listings for a place (and optional kind). Never throws: an API failure reads as empty. */
export async function loadLanding(place: Place, kind?: Kind) {
  const query = buildQuery({
    ...(isArea(place) ? { locality: place.locality } : { city: place.apiCity }),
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

export async function LandingPage({ place, kind }: { place: Place; kind?: Kind }) {
  const { items, total } = await loadLanding(place, kind);
  const heading = landingHeading(place, kind);
  const what = kind ? kind.label.toLowerCase() : 'properties';
  const localities = [...new Set(items.map((p) => p.address.locality).filter(Boolean))].slice(0, 8);
  const siblings = isArea(place) ? AREAS : CITIES;
  const seeAll = isArea(place)
    ? `/listings?locality=${encodeURIComponent(place.locality)}`
    : `/listings?q=${encodeURIComponent(place.name)}`;

  return (
    <div className="container-page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:underline">
          Home
        </Link>{' '}
        /{' '}
        {kind ? (
          <>
            <Link href={landingPath(place)} className="hover:underline">
              {place.name}
            </Link>{' '}
            / <span aria-current="page">{kind.label}</span>
          </>
        ) : (
          <span aria-current="page">{place.name}</span>
        )}
      </nav>

      <h1 className="text-[length:var(--text-3xl)]">{heading}</h1>
      <p className="mt-3 max-w-[var(--measure)] text-muted">
        {total > 0
          ? `${SITE.name} has ${total} ${what} available in ${place.name} right now${
              localities.length && !isArea(place) ? `, including ${localities.join(', ')}` : ''
            }. Call or WhatsApp us on ${SITE.phone} and we will arrange a visit.`
          : `We have no ${what} listed in ${place.name} at this moment. Tell us what you need and we will find it for you.`}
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
          <LinkButton href={seeAll} variant="secondary">
            See all {total} in {place.name}
          </LinkButton>
        </div>
      )}

      {/* Internal links: spread authority across the landing pages and help people refine. */}
      <section aria-labelledby="more" className="mt-14">
        <h2 id="more" className="mb-3 text-[length:var(--text-xl)]">
          {kind ? `More in ${place.name}` : `Browse ${place.name} by type`}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {KINDS.filter((k) => k !== kind).map((k) => (
            <li key={k.slug}>
              <Link href={landingPath(place, k)} className={chip}>
                {k.label} in {place.name}
              </Link>
            </li>
          ))}
          {siblings
            .filter((s) => s !== place)
            .map((s) => (
              <li key={s.slug}>
                <Link href={landingPath(s, kind)} className={chip}>
                  {landingHeading(s, kind)}
                </Link>
              </li>
            ))}
        </ul>
      </section>

      {!isArea(place) && place.slug === 'delhi' && !kind && (
        <section aria-labelledby="areas" className="mt-10">
          <h2 id="areas" className="mb-3 text-[length:var(--text-xl)]">
            Areas in Delhi we cover
          </h2>
          <ul className="flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <li key={a.slug}>
                <Link href={landingPath(a)} className={chip}>
                  {a.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
