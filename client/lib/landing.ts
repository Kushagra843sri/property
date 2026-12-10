/**
 * SEO landing pages: /properties-in/<city> and /properties-in/<city>/<kind>.
 * `apiCity` must match the `address.city` the dealer types on listings (case-insensitive, exact).
 */

export const CITIES = [
  { slug: 'delhi', name: 'Delhi', apiCity: 'Delhi' },
  { slug: 'gurgaon', name: 'Gurgaon', apiCity: 'Gurgaon' },
  { slug: 'noida', name: 'Noida', apiCity: 'Noida' },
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
export type Kind = (typeof KINDS)[number];

export const findCity = (slug: string): City | undefined => CITIES.find((c) => c.slug === slug);
export const findKind = (slug: string): Kind | undefined => KINDS.find((k) => k.slug === slug);

export const landingPath = (city: City, kind?: Kind) =>
  `/properties-in/${city.slug}${kind ? `/${kind.slug}` : ''}`;

/** "Flats for rent in Gurgaon" / "Properties in Gurgaon". */
export const landingHeading = (city: City, kind?: Kind) =>
  kind ? `${kind.label} in ${city.name}` : `Properties in ${city.name}`;
