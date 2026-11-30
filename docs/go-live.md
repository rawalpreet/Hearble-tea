# EKASHAA demo to go-live checklist

This repository is a static, browser-only demonstration. The current checkout, admin screens, offers, and forms do not contact a server. Do not accept real orders until the launch work below is complete.

## Shopify commerce data

- Replace `src/data/products.ts` and `src/data/orders.ts` behind a typed repository/data-layer interface backed by Shopify Storefront/Admin APIs.
- Confirm each product's ingredient declaration, allergens, pack sizes, stock, price, tax treatment, and product images with the business before publishing.
- Move checkout, order creation, discount validation, inventory reservation, and customer data to trusted server-side Shopify flows. Never treat browser localStorage as authoritative.
- Replace sample orders and sample customer details with reviewed production data; never import the demo records.

## Razorpay and checkout

- Create and verify the Razorpay account, payment methods, refund and settlement flows.
- Create orders and payment orders on a trusted server; verify signatures/webhooks server-side and make webhook processing idempotent.
- Keep secret keys out of the browser and repository. Use production secrets management and test-mode credentials in non-production environments.
- Add payment failure, cancellation, refund, tax, shipping and confirmation handling. Do not request card/UPI/bank credentials in this static demo.

## Secure administration

- Replace `/admin/` with an authenticated admin application. Add role-based access, MFA, session expiry, CSRF protections, audit logging, rate limiting and server-side validation.
- Restrict admin and customer data access. Review privacy, retention, consent withdrawal and incident-response requirements with counsel.
- Remove all localStorage demo admin controls from the production storefront.

## Shipping and operations

- Select courier/service providers, configure serviceable PIN codes, rate calculation, label creation, shipment events and returns.
- Confirm packaging, dispatch SLAs, tracking notifications, cash-on-delivery reconciliation and support escalation.
- Review current shipping, cancellation, return/refund, privacy, terms and grievance policies before launch.

## SEO, domain and launch

- Set `site` in `astro.config.mjs` to the verified production origin and `base` to the correct deployment path (use `/` for a custom-domain root).
- Replace the example GitHub Pages sitemap origin with the real canonical domain and validate every generated URL.
- Add 301 redirects from all existing Asha Tea Company URLs to the approved EKASHAA destinations. Preserve query parameters where needed and test old links.
- Review page titles, descriptions, structured data, Open Graph previews, product information and links.
- Remove `noindex,nofollow` only after approval and production verification. Confirm robots directives and sitemap in Search Console after deployment.
- Configure GitHub Pages to use GitHub Actions only for this demo. Establish production deployment approvals and rollback procedures separately.

## Legal, food and brand review

- Verify trademark/brand permission, product names, FSSAI details, labels, ingredient declarations, allergen disclosures and every claim with qualified reviewers.
- Keep health content educational and non-medical; do not imply prevention, treatment or cure. Publish only substantiated, approved claims.
- Replace every policy placeholder and every “To be confirmed” product detail before presenting the catalog as available for sale.
