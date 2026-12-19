# Made Naradeon · portfolio

Personal portfolio of Made Naradeon Handika Pramesta (Deon). Static site built with Astro and TypeScript. The hero draws a photo as a field of dots on a canvas: the three track buttons switch between circuit traces, a halftone with a blue edge map around the pointer, and scan lines.

## Run it

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
npx astro check    # type check
```

## Replace the portrait

The hero never reads the photo in the browser. A script turns it into a small grid at build time.

```sh
python scripts/build_portrait.py path/to/half-body-photo.jpg
```

It writes `public/portrait-grid.json` and `public/portrait-fallback.png`. Use a half-body photo on a plain, light background, evenly lit, at least 2000 px on the long side. Raw photos go in `photo-source/`, which is git-ignored, so only the derived grid is published.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. Import the repository in Vercel (framework: Astro, build command `npm run build`, output `dist`).
3. Add an environment variable `SITE_URL` with the final address, for example `https://your-name.vercel.app`. It turns on canonical links, absolute Open Graph image URLs and the sitemap.
4. Redeploy after setting `SITE_URL`.

## Where things live

- `src/lib/portrait/`: the canvas hero (grid loading, dots, physics, the three render modes).
- `src/lib/thumbs.ts`: dot thumbnails that resolve to the real image on hover, focus or tap.
- `src/content/work/*.md`: the case studies. Every claim must be something the author can defend in an interview.
- `src/data/work.ts`: the home page lists.
- `src/styles/global.css`: colour, type and spacing tokens.
