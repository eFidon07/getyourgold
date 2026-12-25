# Get Your Gold

A single-page gold shop with an admin page, built with Next.js and Tailwind CSS.

## Run it

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD
npm run dev
```

The shop is at http://localhost:3000 and the admin page at http://localhost:3000/admin.

## How it works

- **Products are fixed.** The six products are defined in `src/lib/catalog.ts`. The admin can change each
  one's name, description, price, weight, purity and photo, but can't add or remove products.
- **Orders are requests.** Checkout takes no payment. Orders appear at the bottom of the admin page, and
  you email the customer to arrange payment and delivery.
- **Data is stored in files** under `DATA_DIR` (default `./data`): product edits, uploaded photos and orders.
  Back this folder up; it holds customer contact details.

## Deploying

Run it as a single Node server with a persistent disk: `npm run build && npm start`, behind HTTPS and a proxy
that sets `X-Forwarded-For`. Serverless hosts such as Vercel don't keep local files, so there you would first
need to replace the functions in `src/lib/store.ts` with a database and object storage.

## Before launch

- The prices are samples. Set real ones in the admin page.
- The product photos are computer renders. Replace them with photos of the real items.
- Add your contact details, returns policy and any legal notices your region requires.
