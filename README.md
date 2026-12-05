# GS Measure

Phone app for GS Exteriors: photograph a house, measure it from the photos, and get a material
takeoff and order sheet for siding, trim, fascia, soffit, house wrap, gutters, roofing, decks,
stucco and stone.

It is an installable web app (PWA): open the hosted link on a phone and "Add to Home Screen".
Jobs and photos are stored on the device; nothing is uploaded.

## Workflow

1. **Capture** – guided shot list: one square-on photo per elevation plus corner/eave/roof/deck detail shots.
2. **Measure** – on each photo, mark the four corners of something of known size (garage door,
   entry door, or any rectangle you taped). That corrects for camera angle and sets the scale.
   Then trace walls, gables, windows/doors, eaves, rakes and corners. Anything can also be typed
   in or overridden by hand. Roof sections and decks are entered from a few dimensions.
3. **Takeoff** – pick products (James Hardie, LP SmartSide, Woodtone, house wraps), set waste
   factors, and see every order quantity with how it was calculated. Prices you enter are
   remembered for the next job.
4. **Order** – email/share/copy the order, download CSV, or print to PDF, with a window & door schedule.
5. **Report** – a branded, print-ready measurement report (landscape PDF): cover, summary tables,
   roof, a scaled drawing of every elevation, facades and waste tables, window/door schedule,
   color design renderings, deck plans with materials, the material takeoff and photos.
   Logo, company details and brand color are set once under "Company branding".
   `docs/sample-report.pdf` is an example generated from a test drawing.

## Accuracy notes

- A photo measurement is only valid on the wall plane the reference sits on. Walls that step in
  or out need their own photo/elevation and their own reference.
- Bigger references are more accurate: a 16' garage door beats a 3' entry door; a taped wall
  width beats both.
- Window and door sizes are measured openings — tape them before ordering units.
- Deck framing is a preliminary count; confirm against span tables and local code.

## Development

    npm install
    npm run dev      # local dev server
    npm test         # measurement + takeoff engine tests
    npm run build    # static site in dist/ — host on any static host (HTTPS required for install)

- `src/lib/geometry.ts` – perspective (homography) math
- `src/lib/measure.ts` – photo tracing → dimensions, whole-house roll-up, roof geometry
- `src/lib/catalog.ts` – product catalog and coverage constants (edit here to add products)
- `src/lib/takeoff.ts` – measurements → order quantities
- `src/lib/report.ts` – report tables, facade/opening labels, scaled elevation drawings
- `src/components/` – Capture, Measure, photo editor, Takeoff, Order screens

Catalog sizes are nominal manufacturer dimensions; verify against current price sheets before ordering.
