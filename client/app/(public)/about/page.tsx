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
              `${SITE.name} shows a hand-picked set of properties and answers every enquiry personally. A fuller story about the dealer, their experience and the areas they cover will appear here.`}
          </p>
          <LinkButton href="/contact" size="lg" className="mt-8">
            Get in touch
          </LinkButton>
        </div>
        <div className="lg:col-span-5">
          <Image
            src="/brand/owner.jpg"
            alt={`${SITE.name} owner, seated at the office desk`}
            width={540}
            height={1200}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/5] w-full rounded-lg object-cover object-top"
            priority
          />
        </div>
      </div>
    </div>
  );
}
