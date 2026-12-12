# Changelog

All notable user-visible changes. Format: [Keep a Changelog](https://keepachangelog.com).

## [Unreleased]

### Added

- Area landing pages for West Delhi (`/areas/dwarka`, `/areas/uttam-nagar-east`, `/areas/janakpuri` and the other top areas, each also by type such as PG or flats for rent), linked from the home page's Popular areas and the Delhi page, and listed in the sitemap when they have listings.

- Local SEO landing pages for Delhi, Gurgaon and Noida (`/properties-in/<city>` and `/properties-in/<city>/<type>`, e.g. flats for rent, PG, rooms, shops, offices) with live listings, footer links, sitemap entries and city-level business schema. Pages with no listings are kept out of Google.

- SEO polish: business (`RealEstateAgent`) structured data on every public page, breadcrumb and `dateModified` data on listings, Twitter cards, meta descriptions for Privacy and Terms, sitemap dates from the last listing update (public API now returns `updatedAt`).

- Reviews on every listing: signed-in users rate it out of 5 and leave a comment; the admin can hide or delete reviews.

- Deployment guide, admin guide and handover notes (drafts); `create-admin` command; pluggable rate-limit storage.

- Admin panel: sign in, dashboard, listings manager with photo upload and reordering, leads with status and notes, interests, enquiries, CSV export.

- Public website: home (Buy and Rent entries, PG and room quick links, optional 3D hero), listings with URL-synced filters, property detail with gallery, contact, about, privacy and terms (drafts), sitemap and robots.
- Accounts: OTP signup/login dialog with consent, "Interested" with resume after sign-in, My account (interests, name, consent withdrawal, account deletion).
- Property types: flat, shop, office, PG room, furnished room (BHK for flats only).
- Green and gold brand theme for Shree Shyam Properties.

- Core backend: OTP signup/login with consent, sessions, public listings API with filters, "Interested" with dealer notification, contact enquiries, admin API (listings, images, leads, CSV export, stats), seed script.

- Project scaffold: Next.js client, Express API, env validation, security middleware, CI.
