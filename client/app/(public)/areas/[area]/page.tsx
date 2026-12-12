import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPage } from '@/components/listings/LandingPage';
import { findArea } from '@/lib/landing';
import { landingMetadata } from '@/lib/landing-meta';

type Params = Promise<{ area: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const area = findArea((await params).area);
  return area ? landingMetadata(area) : {};
}

export default async function AreaPage({ params }: { params: Params }) {
  const area = findArea((await params).area);
  if (!area) notFound();
  return <LandingPage place={area} />;
}
