import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPage } from '@/components/listings/LandingPage';
import { findArea, findKind } from '@/lib/landing';
import { landingMetadata } from '@/lib/landing-meta';

type Params = Promise<{ area: string; kind: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await params;
  const area = findArea(p.area);
  const kind = findKind(p.kind);
  return area && kind ? landingMetadata(area, kind) : {};
}

export default async function AreaKindPage({ params }: { params: Params }) {
  const p = await params;
  const area = findArea(p.area);
  const kind = findKind(p.kind);
  if (!area || !kind) notFound();
  return <LandingPage place={area} kind={kind} />;
}
