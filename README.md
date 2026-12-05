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

## Auto-detect (AI) vs. manual tracing

In the photo editor, **✦ Auto-detect** sends the elevation photo to Claude, which marks the walls, gables,
windows, doors, eaves, rakes and corners. They appear as dashed shapes to review: tap one to drag its corners,
change its type, or delete it, then **Keep all**. Manual tracing works exactly as before and is the way to
correct or add anything the detection missed.

- The AI only finds *where* things are. Every dimension still comes from the scale reference, the same as a
  hand-traced shape. If no scale is set, it proposes a door as the reference and asks you to confirm its real size.
- Check window and door sizes before ordering: a corner placed a few pixels off is a fraction of an inch to
  an inch or more, depending on how far away the photo was taken.
- It needs an Anthropic API key (entered once per device, stored only there), or the address of a relay server
  that holds the key so phones do not have to. Photos go to Anthropic's API only when the button is pressed.
- Code: `src/lib/detect.ts`. Runs on iPhone and Android alike.

## Phones

Works as an installable web app on both iPhone (Safari → Share → Add to Home Screen) and Android
(Chrome → Install app). Branding (logo, black/gold palette, Nunito Sans) follows the 2026 GS Exterior Experts
brand guidelines and can be changed under Report → Company branding.

## Hands-off measuring

With auto-measure turned on (Capture tab), each elevation photo is analysed as soon as it is taken. The only
question the crew answers per side is the real size of one door (or a window they can reach with a tape):
tap **Confirm door size**, pick a size, and the app moves to the next side. Everything else is already measured
and can be checked or corrected on the photo.

## Top-down (aerial) view

On the Capture tab, enter the address (or tap **Use my location** at the house) and **Get aerial view**. The app
builds a straight-down image from map tiles, which have a known ground size per pixel, so it is to scale with no
reference. Auto-measure outlines the roof and marks eaves, rakes, ridges, hips and valleys; they can be traced or
corrected by hand in the same editor. Flat sizes are raised to the roof slope using the pitch measured from the
rakes on the elevation photos (editable on the Measure tab). Results feed the roofing and gutter takeoff and get
their own report page.

- Address lookup: OpenStreetMap Nominatim. Imagery: Esri World Imagery (`src/lib/aerial.ts`, one constant to swap).
  Check Esri's terms for commercial use before rolling out; an ArcGIS account may be required.
- Imagery is typically 0.3-0.5 ft per pixel, less in rural areas, and trees can hide roof edges.
- One pitch is applied to the whole roof.
