# SEO to-do (owner actions)

Goal: rank for property, rental and PG searches in Delhi (mainly West Delhi), and later Gurgaon and Noida.
The code side is done (commits `ed37f7e`, `b62109c` on `feat/listings-dec-2026`). These items need the owner.

## Tell Claude

- [ ] **Shop street address**, as shown on Google Maps. Claude will add it to the site and the business structured data (`postalAddress`).

## Do yourself

- [ ] **Google Business Profile**: create and verify it with the shop address, phone, hours and photos. This matters most for "near me" and map results.
- [ ] **Google Search Console**: add `https://www.shyamhomes.co.in` and submit `https://www.shyamhomes.co.in/sitemap.xml`.
- [ ] **Deploy setting**: set `NEXT_PUBLIC_SITE_URL=https://www.shyamhomes.co.in` when deploying (see `docs/deploy.md`). If it is missing, Google is told the site lives at localhost.
- [ ] **Add real listings** in each West Delhi area (Dwarka, Uttam Nagar, Janakpuri, Vikaspuri, Rajouri Garden and so on) with real descriptions and photos. A page with no listings is hidden from Google.
- [ ] **Google reviews**: ask happy clients to leave one.
- [ ] **Local directories**: list the business on Justdial and Sulekha with the same name, address and phone everywhere.

## Later

- [ ] After deploy, test a listing page and the home page with Google's Rich Results test.
- [ ] Gurgaon and Noida pages already exist and appear in Google once listings are added there.
