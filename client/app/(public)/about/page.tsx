import type { Metadata } from 'next';
import Image from 'next/image';
import { LinkButton } from '@/components/ui/Button';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About',
  description: `About ${SITE.name}.`,
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-[length:var(--text-3xl)]">About us</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {/* PLACEHOLDER: replace with the dealer's real story, experience and areas served. */}
          <p className="max-w-[var(--measure)] text-lg">
            {SITE.dealer.bio ??
              `${SITE.name} is run by ${SITE.dealer.name}. We show a hand-picked set of properties and answer every enquiry personally.`}
          </p>
          <LinkButton href="/contact" size="lg" className="mt-8">
            Get in touch
          </LinkButton>
        </div>
        <figure className="lg:col-span-5">
          <Image
            src="/brand/owner.jpg"
            alt={`${SITE.dealer.name}, owner of ${SITE.name}`}
            width={540}
            height={1200}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/5] w-full rounded-lg object-cover object-top"
            priority
          />
          <figcaption className="mt-3">
            <span className="font-display text-xl">{SITE.dealer.name}</span>
            <span className="block text-muted">Owner, {SITE.name}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
