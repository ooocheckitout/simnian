# Simnian

Interactive, unofficial step-by-step 3D guides for assembling sim racing hardware.

[CONTEXT.md](CONTEXT.md) defines the project's vocabulary. Use its terms in code and copy.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` type-checks and builds to `dist`.

## Add an assembly

1. Create `src/assemblies/<id>` with its `manual.pdf`, steps, geometry and model. Use `gt1-evo` as the example.
2. In `box.ts`, copy the tools and the parts list from the manual. Set `finishes` in `index.ts`: a pattern of Part Numbers for each Finish.
3. Add it to the list in `src/assemblies/index.ts`. Copy `gt1-evo/index.html` to `<id>/index.html`, change its title, descriptions and picture, and add the file to `input` in `vite.config.ts`. Add its URL to `public/sitemap.xml`. See [Search results](#search-results).
4. Run the dev server and open `/pictures.html?id=<id>`. Download `<id>.webp` into `public/build` and the other four files into `src/assemblies/<id>/pictures`. If `<id>.webp` shows no large yellow Part, add `&cover=` and a number from 0 to 1. TR120S uses 0.86. Then make the GIF with the command below. Do this again when you change the geometry or the steps.
5. Optional: save each manual page as `pictures/page-<number>.webp`. Without it, the guide shows the PDF.

```sh
ffmpeg -y -f lavfi -i color=0xe9ebed:s=2560x1440 -i src/assemblies/<id>/pictures/build.webp -filter_complex "[0][1]overlay=format=rgb:shortest=1,untile=4x3,setpts=N/2/TB,fps=2,tpad=stop_mode=clone:stop=4,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none" public/build/<id>.gif
```

Shared profile and fastener shapes are in `src/scene/hardware.ts`. Helpers that place them as Parts are in `src/assemblies/parts.ts`. The TR120S and TR160S are one frame at two rail heights, so both use `src/assemblies/trak-racer`.

## Search results

The visitor has the box open and is stuck on the Manual. Each page answers the requests people type at that moment, and its description starts with a problem from that Manual. The texts are in the `index.html` of each page: one in the root and one in a folder per guide. A change to the shared part of `<head>` goes into all of them.

| Page | Search requests | Problem |
| --- | --- | --- |
| `/` | sim rig assembly, sim rig instructions, sim rig manual | The rig came in pieces and the manual is flat drawings |
| `/gt1-evo` | sim lab gt1 evo manual, sim lab gt1 evo assembly instructions, simlab gt1 evo assembly | 70 M8 slot-nuts and 28 brackets: which goes where |
| `/p1x-pro` | sim lab p1x pro manual, sim lab p1x pro assembly instructions, p1x pro instructions | Feet and upright plates come in left and right versions (pages 6, 11, 12) |
| `/tr120s` | trak racer tr120 manual, trak racer tr120 assembly, trak racer instructions | Printed part counts do not match the drawings (steps 07, 08) |
| `/tr160s` | trak racer tr160 manual, trak racer tr160 assembly instructions, tr160 assembly | 77 pages with 3 pedal and 4 wheel mount options |
| `/gt-omega-prime` | gt omega prime assembly instructions, gt omega prime manual, gt omega prime instructions | Part 13 is an end cap on page 4 and the shifter plate on page 8 |
| `/wheel-stand-2` | next level racing wheel stand 2.0 manual, next level racing wheel stand 2.0 instructions, next level racing wheel stand 2.0 assembly | The box list counts 14 M8 x 16 bolts, the steps use 16 |

The requests come from Google autocomplete, December 2026. Autocomplete shows what people type, not how often.

Keep titles under 60 characters and descriptions under 160. Write only problems you can point to in the Manual.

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

The app uses HTML5 history routing, so the host must serve `index.html` for unknown paths. On Render, add a rewrite rule from `/*` to `/index.html`. Search engines need this too: without it, every Step URL returns 404. Each guide has its own `<id>/index.html`, which Render serves before it applies the rule. After a deploy, check that `https://simnian.com/gt1-evo` returns the GT1-EVO title.
