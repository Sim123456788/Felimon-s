# Felimon’s storefront

**Live site:** https://felimon-s.vercel.app

The online store for Felimon’s Footwear in Iloilo City, built with Next.js (App Router), TypeScript, Tailwind CSS and Zustand. Login, payments and email run in a local test mode (see below).

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | Route type generation and TypeScript check |
| `npm test` | Catalog, search and pricing tests |
| `npm run seed` | Regenerate `src/data/products.json` |
| `npm run icons` | Render PNG icons from the brand mark |

## Structure

```
src/app          routes
src/components   UI components
src/lib          data access, filtering, pricing, cart store, siteConfig
src/data         products, articles, branches, FAQs (JSON)
public/brand     logo files and app icon
tests            unit tests
```

Business settings (contact details, free-delivery threshold, discounts, promo end date, delivery fees) are in `src/lib/siteConfig.ts`.

## Best sellers and product photos

- `scripts/bestsellers.mjs` holds the real models (name, price, short description, price source). Prices were looked up on 2026-11-26: confirm them with your supplier. Sizes and stock are samples. Run `npm run seed` after editing.
- Photos live in `public/products` and are openly licensed (CC0, CC BY, CC BY-SA). Credits are in `src/data/photo-credits.json` and shown at `/credits`; keep them if you keep the photos.
- To use your own photo, add it to `public/products`, set it as the product’s `photo` and add a credit entry (the tests require one).
- `npm run import` replaces the whole catalog, including these.

## Real products and photos only

The store lists only real products. Nothing is drawn: a product without a photo shows a “Photo coming soon” tile. Menus, category tiles and links that would lead to an empty page are hidden and come back when you add products. `npm run seed -- --samples` also loads an invented sample catalog (apparel, youth, sale, slides) for development; don’t publish it.

## Adding the XT-6 photo (homepage hero)

The hero features the Salomon XT-6 White. It shows a feature panel until a photo is added. The background is removed automatically on a Mac:

```bash
npm run photo -- xt-6-white ~/Downloads/your-xt6.jpg --artist "Felimon's" --license "Own photo"
```

Use your own photo of the pair, or one your distributor has authorised.

## Importing real products

`npm run import -- <file.json> [--exclude-vendor "Name"] [--limit 300]` replaces the mock catalog with products from a Shopify-format feed (`{ "products": [...] }`, the format of a Shopify store’s `/products.json` or a product export).

- Only facts are kept: brand, model, colorway, sizes, availability and price. Descriptions and photos are not copied; product images stay as placeholder illustrations.
- The feed has no stock counts, so available sizes are set to 5 and sold-out sizes to 0. Adjust in `src/data/products.json` or connect your inventory.
- Brands, the Brands menu and Footwear Icons update automatically. `npm run seed` brings the mock catalog back.

## Test mode: login, payments and email

These work end to end but are temporary, so you can try the whole store locally.

| Feature | How it works now | Where |
|---|---|---|
| Login | Real accounts: passwords hashed with scrypt, sessions in an httpOnly cookie | `src/server/auth.ts`, `src/app/api/auth/*` |
| Payments | GCash, Maya and card open a **test payment page** with Approve, Decline and Cancel. Cash on delivery and bank transfer (test account) confirm right away. No card or wallet details are ever asked for | `src/app/pay/*`, `src/app/api/payments` |
| Email | Every email (welcome, order, payment receipt, newsletter, inquiries) is saved to the **test inbox** at [/mailbox](http://localhost:3000/mailbox) instead of being sent | `src/server/mail.ts` |
| Data | Locally in `.data/db.json` (git-ignored; delete it to start fresh). On Vercel in a private Blob store (`felimons-data`), used when `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` is set | `src/server/db.ts` |

Prices, stock limits and discounts are recalculated on the server when an order is placed. The bag and wishlist stay in the browser.

The test inbox is on during `npm run dev` and off in production unless `TEST_MAILBOX=1` is set. Turn `testMode` off in `siteConfig.ts` once real providers are connected.

## Going live: replace the test pieces

1. **Database:** swap `src/server/db.ts` for a real database (Postgres, Supabase, etc.). One JSON file works for trying the store, but every write rewrites all data and it slows down as orders grow.
2. **Payments:** use PayMongo, Xendit or another Philippine gateway. Create a checkout session in `POST /api/orders` instead of the `/pay` test page, and mark orders paid from the provider’s webhook, not from the browser.
3. **Email:** replace the body of `sendEmail` in `src/server/mail.ts` with your provider (Resend, SendGrid or SMTP).
4. **Login:** add password reset by email and rate limiting on `/api/auth/login`, or move to a hosted auth provider.
5. **Catalog:** replace `getProducts`, `getProduct` and `search` in `src/lib/data.ts` with your product source, and decrement stock when orders are paid.

## Deploy to Vercel

The live project is `mpte/felimons` (https://felimons.vercel.app), deployed from this folder with the Vercel CLI:

```bash
vercel deploy --prod
```

- Deploys are **not** triggered by `git push`: the project isn’t connected to GitHub. To connect it, the Vercel account needs write access to the repository (Project → Settings → Git).
- **Setting up another Vercel project** (for example one connected to the GitHub repository): the repository root is the app, so leave Root Directory empty. Then add Storage → Blob → a **private** store and connect it to the project, and redeploy. Without it, sign-up and checkout don’t work on Vercel.
- Orders and accounts are stored in the `felimons-data` Blob store. `vercel.json` runs the site in Singapore (`sin1`), next to the store.
- While `testMode` is on, search engines are blocked and the test inbox is off.

## Before launch

- Replace the placeholder phone, email, street address, opening hours and social links in `src/lib/siteConfig.ts`.
- Have a lawyer review the policies in `src/lib/legal.ts` (Terms, Privacy, Shipping, Returns) and register with the NPC if required.
- Replace the placeholder product illustrations with photography you have the right to use.
- Confirm you are authorised to resell every brand listed.
- Run Lighthouse on the deployed site.
