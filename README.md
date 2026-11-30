# EKASHAA — Tea that travels

An original, mobile-first static demo storefront for EKASHAA by Asha Tea Company, Mumbai. Product and article content lives in `src/data/`; shopping, checkout, admin edits, offers and sample records run entirely in browser localStorage.

> **Demo only. No real orders or payments.** Do not enter real customer or payment information.

## Local development

Requirements: Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. Build and preview the static site with:

```sh
npm run build
npm run preview
```

## GitHub Pages deployment

1. Push this project to a GitHub repository named `Hearble-tea`, on the `main` branch.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. The workflow at `.github/workflows/deploy.yml` installs dependencies, builds `dist/`, and deploys on each push to `main`.
4. The project is configured with `base: '/Hearble-tea'` and will be served at `https://<github-user>.github.io/Hearble-tea/`.
5. If the repository name changes, update `base` in `astro.config.mjs`, every absolute URL in `public/sitemap.xml`, and the corresponding canonical `site` origin before deployment.

Every built page is marked `noindex,nofollow`. Replace the example canonical origin in Astro config and the sitemap, then review [docs/go-live.md](./docs/go-live.md) before any production launch.

## Demo routes

- Shop, product detail, bundle, bag and checkout
- Simulated Razorpay/COD, local order confirmation and local order tracking
- Offers and browser-only discount codes
- Tea Club, consent-based email form, journal, FAQ, story, contact and policy placeholders
- `/admin/` — labelled **Demo back end**; changes remain in the current browser

Use the fake sample tracking number `DEMO-1001` to view a sample order. Admin product records, order statuses, stock, discount codes and contact submissions are not shared across browsers and are not secure.

## Content and safety

Unconfirmed product ingredients are marked “To be confirmed”. Price options are labeled Option A / Option B when pack sizes are unknown. This site makes no disease prevention, treatment or cure claims and contains no customer reviews or health-study claims. Illustrations are original SVG placeholders intended to be replaced with approved product photography.
