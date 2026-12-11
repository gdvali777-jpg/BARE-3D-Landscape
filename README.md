# Bare by Biograpi Living

Interactive site for Bare, a residential building on Niko Lomouri Street in Avlabari, Tbilisi.

- One building, block code `BR`: apartments on floors 2–5, 47 in total (Bitrix24 catalogue, section BARE, apartments only). Floor 5 is the mansard. The 2 commercial units on floor 1 and the 20 parking spaces on floor -1 are counted in the project facts but not listed.
- Languages: Georgian, English and Russian.
- Built from the Sakeni site ([SAKENI-3D-Landscape](https://github.com/gdvali777-jpg/SAKENI-3D-Landscape)), with the Hisni render behaviour: floors follow the building's curved lines, stay transparent at rest, and the hovered or tapped floor turns green with a tip saying how many apartments on it are free.

The site is meant for [https://bare.biograpi.ge/](https://bare.biograpi.ge/). `public/CNAME` is that domain. It replaces the earlier 360° site ([BARE-360](https://github.com/gdvali777-jpg/BARE-360)); its panoramas `bare1` and `bare2` are copied into `public/pano/`.

Sales phone: 0322 500 505 (`tel:+995322500505`). WhatsApp: [https://api.whatsapp.com/send?phone=995577353581](https://api.whatsapp.com/send?phone=995577353581).

## What the site does not have yet

The catalogue has no floor drawing for Bare, and there is no 3D model. Three apartments on floor 4 (30, 36, 37) have no room count, view or side in the catalogue. So the site is render-led: render → floor → apartment card with the room count, area, living and summer area, view, side, status, and a price only when the apartment is available. When floor plans (PDF or DWG) and a high-resolution render arrive from the designers, plans and the 3D view can be added (`PROJECT.has3d` in `src/project.config.js`).

## Run locally

```bash
npm ci
npm run dev
```

Vite uses `base: '/'`. Open [http://localhost:5173/](http://localhost:5173/). GTM loads only on bare.biograpi.ge.

## Deploy

Pushes to `main`, and manual runs from the Actions tab, build the site and upload `dist/` to GitHub Pages (`.github/workflows/pages.yml`). On the repository, **Settings → Pages → Source** is **GitHub Actions**.

## Data

| Output | Script | Source |
| --- | --- | --- |
| `public/data/apartments.json` | `scripts/build-bare-data.py` | `scripts/bare-bitrix-2026-12-10.txt`, a read-only export of the Bitrix24 catalogue (section BARE, ფართის ტიპი = ბინა), 10 Dec 2026 21:48 |
| status and price updates | `scripts/refresh-inventory.mjs` | Bitrix24 REST, list/get methods only (`.github/workflows/refresh-inventory.yml`) |
| `public/data/render-frames.json` | measured by hand | street render, see `docs/RENDER-FRAMES.md` |

Prices are stored only for available apartments. The data holds no client, deal or product identifiers.

The refresh workflow needs the repository secret `BITRIX_WEBHOOK_URL` (an inbound webhook on crm.biograpi.ge with catalogue read access). Without it the run does nothing. Changes arrive as a pull request.

## Lead form

The request button loads the Bitrix24 forms 18 (Georgian) and 19 (English), "Bare 3D Tour". Leads go to Mariam Bakhtadze with source "Website 3D Tour" and preferred project BARE.

## UI

The site opens on the render (`?view=block&tower=BR&block=BR&mode=render`). Deep links: `?view=floor&tower=BR&floor=3`, `?apt=BR-03-021`, `?lang=ka|en|ru`.

## Tests

```bash
npm run test:data
npx playwright test --config=playwright.smoke.config.js
```
