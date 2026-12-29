# Simnian

Interactive, unofficial step-by-step 3D guides for assembling sim racing hardware.

[CONTEXT.md](CONTEXT.md) defines the project's vocabulary. Use its terms in code and copy.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` type-checks and builds to `dist`.

## Add an assembly

1. Create `src/assemblies/<id>` with its `manual.pdf`, steps, geometry and model. Use `gt1-evo` as the example.
2. In `box.ts`, copy the tools and the parts list from the manual. Set `finishes` in `index.ts`: a pattern of Part Numbers for each Finish.
3. Add it to the list in `src/assemblies/index.ts`. Add its URL to `public/sitemap.xml` and its name to the description in `index.html`. Add a new brand to the title there and in `AssembliesPage.vue`.
4. Run the dev server and open `/pictures.html?id=<id>`. Download the four files into `src/assemblies/<id>/pictures`. Do this again when you change the geometry or the steps.
5. Optional: save each manual page as `pictures/page-<number>.webp`. Without it, the guide shows the PDF.

Shared profile and fastener shapes are in `src/scene/hardware.ts`. Helpers that place them as Parts are in `src/assemblies/parts.ts`. The TR120S and TR160S are one frame at two rail heights, so both use `src/assemblies/trak-racer`.

## Model accuracy

Profile and bolt sizes come from the manuals. Positions, plates and brackets without a printed dimension are estimated from the drawings. Measure your own parts before you drill or cut.

Where a manual offers options, a guide follows one:

- P1X Pro: wheel deck, not the Front Mount.
- TR120S: pedal plate TR80-PBPL2, above the rails.
- TR160S: pedal option 1 in the lower position and wheel mount option 1. No shifter mount.
- Wheel Stand 2.0: shifter on the left as drawn, handbrake plate flat, cradle open. Steps 19 to 22, for folding and the separate GTSeat Add-on, are left out.

The Wheel Stand 2.0 manual prints no dimensions. Its model is scaled from the side view on page 14 and the front view on page 10, with the maker's overall size of 925 x 575 x 785 mm. Its box list counts 14 M8 x 16 bolts, but steps 3 to 16 use 16, without the four that come fitted in the posts.

## Manuals

Steps refer to page numbers, so each assembly keeps the exact manual version it was built from. When you replace a manual, check every step's page.

| Assembly | Version | Source |
| --- | --- | --- |
| GT1-EVO | 3.3, 02-06-2026 | [Sim-Lab downloads](https://sim-lab.eu/downloads) |
| P1X Pro | 1.09, 14-04-2025 | [Sim-Lab downloads](https://sim-lab.eu/downloads) |
| GT Omega Prime | Not stated | [GT Omega PDF](https://www.gtomega.co.uk/cdn/shop/files/Prime_Cockpit_assembly_guide.pdf) |
| Trak Racer TR120S | 1A, 28-04-2026 | [Trak Racer PDF](https://cdn.shopify.com/s/files/1/0601/1312/5540/files/TR120S--2026.4.28.pdf) |
| Trak Racer TR160S | V2, published 10-12-2024 | [Trak Racer PDF](https://cdn.shopify.com/s/files/1/0601/1312/5540/files/TR160s_V2_1_1_1.pdf) |
| Wheel Stand 2.0 | 28-10-2021, from the file name | [Next Level Racing PDF](https://nextlevelracing.com/wp-content/uploads/2021/11/FINAL-WS2.0-INSTRUCTIONS-28102021-1.pdf) |

Manuals belong to their manufacturers. The MIT license of this repository does not cover them.

## Visitor counts

[GoatCounter](https://ooocheckitout.goatcounter.com) counts visits without cookies. The account is shared with simpicker, so filter the dashboard by `simnian`.

- `/simnian.com/<id>`: a visit to the start page or a guide
- `simnian start: <id>`: the visitor went past the first Step for the first time
- `simnian built: <id>`: the visitor tapped "I built it"

## Deploy

The app uses HTML5 history routing, so the host must serve `index.html` for unknown paths. On Render, add a rewrite rule from `/*` to `/index.html`. Search engines need this too: without it, every guide URL returns 404.
