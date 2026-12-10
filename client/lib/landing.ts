/**
 * SEO landing pages for a "place" (a city or an area) with an optional kind:
 *   /properties-in/<city>[/<kind>]   and   /areas/<area>[/<kind>]
 * City `apiCity` must match the `address.city` the dealer types on listings (the server also
 * treats Gurgaon/Gurugram and Delhi/New Delhi as one). Area `locality` must be one of the
 * dealer's top-area names in server/src/modules/properties/areas.ts.
 */

export const CITIES = [
  { slug: 'delhi', name: 'Delhi', apiCity: 'Delhi' },
  { slug: 'gurgaon', name: 'Gurgaon', apiCity: 'Gurgaon' },
  { slug: 'noida', name: 'Noida', apiCity: 'Noida' },
] as const;

// The dealer's West Delhi areas. `name` is what people search; `locality` is the server's area key.
export const AREAS = [
  { slug: 'dwarka', name: 'Dwarka, Delhi', locality: 'Dwarka (any sector)' },
  { slug: 'dwarka-mor', name: 'Dwarka Mor, Delhi', locality: 'Dwarka Mor' },
  { slug: 'uttam-nagar-east', name: 'Uttam Nagar East, Delhi', locality: 'Uttam Nagar East' },
  { slug: 'uttam-nagar-west', name: 'Uttam Nagar West, Delhi', locality: 'Uttam Nagar West' },
  { slug: 'nawada', name: 'Nawada, Delhi', locality: 'Nawada' },
  { slug: 'janakpuri', name: 'Janakpuri, Delhi', locality: 'Janakpuri' },
  { slug: 'vikaspuri', name: 'Vikaspuri, Delhi', locality: 'Vikaspuri' },
  { slug: 'rajouri-garden', name: 'Rajouri Garden, Delhi', locality: 'Rajouri Garden' },
  { slug: 'ramesh-nagar', name: 'Ramesh Nagar, Delhi', locality: 'Ramesh Nagar' },
  { slug: 'shubhas-nagar', name: 'Shubhas Nagar, Delhi', locality: 'Shubhas Nagar' },
] as const;

export const KINDS = [
  { slug: 'flats-for-rent', label: 'Flats for rent', purpose: 'rent', type: 'flat' },
  { slug: 'flats-for-sale', label: 'Flats for sale', purpose: 'buy', type: 'flat' },
  { slug: 'pg', label: 'PG', purpose: 'rent', type: 'pg' },
  { slug: 'rooms-for-rent', label: 'Furnished rooms for rent', purpose: 'rent', type: 'room' },
  { slug: 'shops', label: 'Shops', type: 'shop' },
  { slug: 'offices', label: 'Offices', type: 'office' },
] as const;

export type City = (typeof CITIES)[number];
export type Area = (typeof AREAS)[number];
export type Place = City | Area;
export type Kind = (typeof KINDS)[number];

export const isArea = (p: Place): p is Area => 'locality' in p;

export const findCity = (slug: string): City | undefined => CITIES.find((c) => c.slug === slug);
export const findArea = (slug: string): Area | undefined => AREAS.find((a) => a.slug === slug);
export const findKind = (slug: string): Kind | undefined => KINDS.find((k) => k.slug === slug);

export const landingPath = (place: Place, kind?: Kind) =>
  `${isArea(place) ? '/areas' : '/properties-in'}/${place.slug}${kind ? `/${kind.slug}` : ''}`;

/** "Flats for rent in Gurgaon" / "Properties in Dwarka, Delhi". */
export const landingHeading = (place: Place, kind?: Kind) =>
  kind ? `${kind.label} in ${place.name}` : `Properties in ${place.name}`;

/** Every place that gets landing pages. */
export const PLACES: readonly Place[] = [...CITIES, ...AREAS];
