import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPage } from '@/components/listings/LandingPage';
import { findCity, findKind } from '@/lib/landing';
import { landingMetadata } from '@/lib/landing-meta';

type Params = Promise<{ city: string; kind: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await params;
  const city = findCity(p.city);
  const kind = findKind(p.kind);
  return city && kind ? landingMetadata(city, kind) : {};
}

export default async function CityKindPage({ params }: { params: Params }) {
  const p = await params;
  const city = findCity(p.city);
  const kind = findKind(p.kind);
  if (!city || !kind) notFound();
  return <LandingPage place={city} kind={kind} />;
}
