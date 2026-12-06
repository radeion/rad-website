# Radeion Web

Radeion.ai is a Next.js healthcare intelligence website for a B2B platform inspired by enterprise healthcare analytics, clinical decision support, risk adjustment, quality assurance, and governed AI workflows.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- CSS-only animation and theme handling
- Product and solution content shared through `src/data/site.json`

## Routes

- `/`
- `/products`
- `/solutions`
- `/resources`
- `/company`
- `/demo`
- `/security`
- `/privacy`

## Editable Content

Edit the `products` and `solutions` arrays in `src/data/site.json` to update the homepage cards, listings, navigation, and detail pages. Keep existing slugs to preserve URLs.

Edit other copy and page layouts in page and component files:

- `src/app/page.tsx`
- `src/app/products/page.tsx`
- `src/app/solutions/page.tsx`
- `src/app/company/page.tsx`
- `src/components/sections.tsx`
- `src/components/site-header.tsx`

## Demo Requests

The demo form posts to `/api/demo-requests`, sends an email through Resend, and saves a local development copy to `data/demo-requests.json`.

The company contact form posts to `/api/contact-requests` and sends an email through Resend.

Required environment variables:

```bash
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=Radeion Website <admin@radeion.ai>
RESEND_TO_EMAIL=admin@radeion.ai
```

Emails are sent to `RESEND_TO_EMAIL`. If it is not set, the app falls back to `admin@radeion.ai`.

Use the same values locally and in Vercel once `radeion.ai` is verified in Resend DNS:

```bash
RESEND_FROM_EMAIL=Radeion Website <admin@radeion.ai>
RESEND_TO_EMAIL=admin@radeion.ai
```

The website host can be `localhost`, `radeion.vercel.app`, or `www.radeion.ai`; Resend only requires the sender domain in `RESEND_FROM_EMAIL` to be verified. The demo form also saves a local development copy to `data/demo-requests.json`, but skips that JSON save on Vercel because production functions should send email instead of writing runtime files.

## Future Content

See `docs/developer-walkthrough.md` for a complete codebase map and developer onboarding guide.

See `docs/mdx-resources-setup.ts` for the commented MDX resource plan.

See `docs/extension-architecture.md` for a future browser extension architecture note. No extension code is included.

## Commands

```bash
npm run dev
npm run lint
npm run build
```

## Quality checks

### Google Analytics

To enable GA4, add `GOOGLE_ANALYTICS_ID` with the web data stream's `G-...` measurement ID to the production build environment and redeploy. An unset or invalid value leaves analytics off. Use this integration as the site's only Google tag and use Enhanced Measurement for browser-history page views. Disable GA4's Form interactions setting and review the site's privacy notice and any required consent controls before enabling the tag.

### Development checks

Use Node.js 24 LTS for local development and CI. Run `npm ci` to install the locked dependencies.

- `npm run check` runs ESLint, Prettier, TypeScript, and the coverage suite.
- `npm run format` applies Prettier formatting.
- `npm test` runs the suite once. `npm run test:watch` reruns tests as files change.
- `npm run test:coverage` enforces 100% line coverage and at least 98% statement, branch, and function coverage across `src/**/*.{ts,tsx}`. Each API handler and email module also has a 98% minimum for all four metrics. Open `coverage/index.html` for the report.

GitHub Actions runs the quality checks and builds the site on pull requests and pushes to `main`. Tests mock the email provider and local submission storage, so they run without Resend credentials or real email delivery.
