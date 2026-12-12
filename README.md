# Sri Bhavani Designer Boutique

A Next.js App Router storefront for browsing designer blouses, Maggam and hand embroidery, kids' pattu lehengas, and festive dresses. Customers can request custom designs online and collect accepted orders from the Ram Nagar boutique; the site does not offer home delivery or appointment booking.

## Run locally

Install dependencies from the workspace root:

```powershell
npm run install:all
```

Start the storefront and API:

```powershell
npm run dev
```

- Storefront: `http://localhost:3000`
- Express API: `http://localhost:5000`

The Next.js app can also be run on its own with `npm run dev --prefix client`. The API's environment template is `server/.env.example`; configure `MONGODB_URI` in `server/.env` when using API features.

## Catalogue and product pages

- `/search` — search the complete design catalogue.
- `/collections/new-arrivals`
- `/collections/bridal-blouses`
- `/collections/maggam-hand-embroidery`
- `/collections/kids-pattu-lehengas`
- `/collections/designer-dresses`
- `/collections/everyday-blouses`
- `/products/[product-slug]` — design details and custom-request options.
- `/wishlist` — locally saved designs.

The catalogue is generated from 40 illustrative sample designs in `client/app/catalogData.js`. The sample listings intentionally have no published prices and are marked made to order; replace or verify catalogue data with the boutique before launch. The storefront is intentionally text-first and does not display product or editorial photos.

Search supports boutique terms such as *ravika*, *aari*, *pattu*, and *langa voni*, as well as typo suggestions. Filters and sorting are reflected in the URL. Search history, wishlist, and bag data are stored in the visitor's browser.

## Boutique details and launch checklist

- Update identity, contact, pickup address, and opening-hours confirmation flags in `client/app/storeSettings.js`. Unconfirmed contact and address data are intentionally not published as verified details.
- Verify product names, ready-to-collect inventory, options, prices, lead times, alteration terms, and collection instructions with the boutique.
- The custom-design form is a prefilled message draft; it does not transmit submissions. Visitors are directed to the boutique's Instagram profile to send the request.
- The cart, checkout, and order confirmation are frontend prototypes. They do not create or transmit an order or collect payment.
- Review all route copy and policy text with the boutique before publishing.

## Build

```powershell
npm run build
```

The root `build` script builds the Next.js client. Use `npm start` to start the client and Express server together after configuring the production environment.
