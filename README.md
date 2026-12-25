# Purrse website

The home page, three free calculators, privacy policy and terms share one English site at https://www.getpurrse.com/. Run `npm ci` and `npm run dev` to work locally. Use Node 24 for the TypeScript tests.

## International examples

The pre-rendered pages show a USD example. After the page loads, the browser's locale suggests a currency and formats the numbers. Visitors can override the suggestion on the home page or any calculator. Only that currency code goes into session storage. The calculators keep editable amounts on the page and ask before replacing them with a different example.

Each currency has a fictional price scale derived from Purrse's sample lunch. No exchange rates are used. On a Mac with the mobile repository checked out as `../purrse`, refresh `src/currencies.json` with `node scripts/sync-currencies.mjs` when the supported currencies, minor units or examples change. Review changes to regional defaults. The normal build uses the checked-in file.

The 30-second video and eight screenshots use a USD demo account. The site's WebP images in `public/assets/global` are 828 pixels wide, derived from the mobile project's `design/store/global-en/medium` posters. Keep IDs in `src/Dialogs.tsx` aligned with the filenames. The English site and example picker do not change app accounts.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run check:seo` in that order. Run `npm run preview` to inspect the production files in `dist`. Try a decimal comma, a currency without minor units and one with three digits. Verify cancellation after editing, the back button, the tour and the beta link. Confirm the approved legal text and revision dates before publishing.

