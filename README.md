# mina mankarious

This illustrated portfolio uses the same Next.js project and public URL structure as the November 25 release. The production deployment uses the main branch of this repository.

## Local preview

Use Node 22.24 or newer with Bun. The build runs a Node script that imports a TypeScript module.

```sh
bun install --frozen-lockfile
bun run build
bun run start --hostname 127.0.0.1 --port 3038
```

Open [the local site](http://127.0.0.1:3038). Use `bun run dev` for editing. The development build has a separate cache.

## Structure

- `next.config.mjs` routes the homepage, Work, About, Writing, 26 essays and 16 topic indexes to the HTML documents in `public/_redesign`. Edit those documents for the public pages.
- `public/folio/base.css`, `motion.css` and `site.js` handle shared styling, motion and navigation. `voyage.css` and `voyage.js` handle the three homepage illustrations. Navigation accepts clicks, swipes and the left and right arrow keys while the controls have focus.
- `public/assets/site.css` styles the static pages, with `article.css` for reading. `public/assets/writing-index.js` supplies article search and filters.
- `src/app` and `src/components` serve the tools, newsletter, calendar, media kit, privacy policy, error pages and API endpoints. The metadata, feed, schema, article data and sitemap retain their original sources.
- `ARTWORK.txt` records the illustration prompts and file paths. The logo is the original `public/assets/mm.svg`.
- The live calendar, newsletter, AI integrations and other private services require the original hosting environment's configured credentials. Keep local secrets and deployment credentials out of version control.

## Interaction

The Calling, Green Pastures and A City on a Hill are imagined biblical landscapes. The gallery opens on The Calling. A shared animation clock drives the wind, surf and flight. The arrows and mobile swipes change prints. The pause control beside the arrows remembers the choice in the current tab, including on Book and Newsletter. The homepage work section uses text and links only. The Work and Writing pages retain their illustrated headings.

The original images stay in place under the animated layers. The browser loads `public/folio/landscape.js` when motion is allowed. This module runs at up to 30 frames per second while the illustration is visible. `surfaces.js` uses WebGL 2 to render the sail, ocean and river, with a lighter pen-stroke version for browsers without WebGL. `flight.js` draws the doves, and `grove.js` draws olive branches, grasses, light and the waterfall. Coordinates in these modules refer to the 1672 by 941 prints. If the artwork changes, check the positions of the surface boundaries, birds and branches.

The document head enables native page transitions before the browser loads external stylesheets. Keep this small inline rule on both the static pages and the Next.js layout. The header stays in place as the page changes. Browsers without cross-document transitions use the same title, illustration and scroll entrances. The system reduced-motion setting disables the animations and smooth scrolling.

## Mobile layout and image delivery

On narrow screens the introduction sits above the illustration. Short landscape screens put the text beside the print. The gallery reserves space for the pause button while the first image loads. The header, navigation buttons and form controls have a minimum touch area of 44 by 44 CSS pixels.

The first print uses a responsive preload and a matching picture source. Keep the two size declarations in sync. The gallery uses the same decoded image for the page and its live effects. Additional prints are requested on demand on touch devices. The artwork in `public/folio/prints` includes 1152 and 1672 pixel AVIF exports, separate Work and Writing engravings and a small paper texture. The original WebP prints are the fallback. The production server caches these derivatives for seven days. Change their paths if replacing an illustration before its cache expires.

## Checks

Run these in another terminal while the local production build is running.

```sh
bun run check:identity
node scripts/verify-routes.mjs http://127.0.0.1:3038
node scripts/verify-experience.mjs http://127.0.0.1:3038
node scripts/verify-mobile.mjs http://127.0.0.1:3038
node scripts/verify-motion.mjs http://127.0.0.1:3038
node scripts/verify-landscapes.mjs http://127.0.0.1:3038
```

The route check reads the public sitemap, compares local paths and canonicals, and checks internal destinations. Supply the previous project directory as its second argument to compare static links and section IDs. The browser check uses Chrome on macOS or the executable given in `CHROME_PATH`. It tests desktop and mobile interactions, intercepts the newsletter request, and checks 63 pages at 320, 768 and 1366 CSS pixels.

The mobile check tests target size and reachability, touch swipes, rotation, and on-demand loading in Chrome. The landscape check compares rendered frames on desktop and mobile, verifies that the name and biography stay still and checks that pausing, hiding or scrolling the illustration offscreen stops drawing. It also checks reduced motion.
