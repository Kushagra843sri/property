import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPage } from '@/components/listings/LandingPage';
import { findCity } from '@/lib/landing';
import { landingMetadata } from '@/lib/landing-meta';

type Params = Promise<{ city: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const city = findCity((await params).city);
  return city ? landingMetadata(city) : {};
}

export default async function CityPage({ params }: { params: Params }) {
  const city = findCity((await params).city);
  if (!city) notFound();
  return <LandingPage place={city} />;
}
