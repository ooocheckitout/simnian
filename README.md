# Simnian

Interactive, unofficial step-by-step 3D guides for assembling sim racing hardware.

[CONTEXT.md](CONTEXT.md) defines the project's vocabulary. Use its terms in code and copy.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` type-checks and builds to `dist`.

## Add an assembly

1. Create `src/assemblies/<id>` with its steps, geometry and model. Use `gt1-evo` as the example.
2. Add it to the list in `src/assemblies/index.ts`.

Shared profiles and fasteners are in `src/scene/hardware.ts`.

## Deploy

The app uses HTML5 history routing, so the host must serve `index.html` for unknown paths.
