# Comet 3D storefront (concept)

```
pnpm install
pnpm dev      # http://localhost:5173
pnpm build    # production build in dist/
```

## Stack
- **Vite + React 19 + TypeScript**: static build that can be hosted on any CDN (Vercel, Netlify, Cloudflare Pages).
- **three.js via React Three Fiber + drei**: the hero, showroom and product scenes.
- **Custom GLSL** for the cursor-following gradient (one full-screen quad in the same canvas as the shoe) and for the colourway recolour.
- **zustand** for the cart (saved to localStorage). **framer-motion** for the overlays.

## Why it stays fast
- The first paint is the HTML headline plus a CSS gradient. three.js (~270 KB gzipped) and the model load in lazy chunks after that, and the entry bundle is ~75 KB gzipped.
- Models are compressed with meshopt geometry and WebP textures. The hero loads a lighter Sourbomb (`sourbomb-hero.glb`: 18 MB from Higgsfield down to 1.5 MB, preloaded in `index.html`), the rack uses ~0.3 MB versions, and the 3-5 MB detailed ones load only on a product page.
- Colourways are a hue shift in the shader. Six shoes share one geometry, one set of textures and one compiled shader.
- Each canvas only renders while it's on screen (IntersectionObserver), and stops while the product view covers the page.
- Resolution drops on slow GPUs (`PerformanceMonitor`). The showroom uses invisible hit boxes instead of raycasting 40k-triangle meshes. Shadows are fake blob shadows, so there are no shadow-map passes.

## Adding or upgrading a model
Originals live in `../model-sources/<shoe>/` so they can be re-exported without paying again.

1. Make clean single-shoe views from the photos (side, rear 3/4, front-top 3/4) with an image edit: grey background, even light, second shoe removed. Add the real sole photo.
2. Generate with Higgsfield `hyper3d_rodin_v2_5_image_to_3d` (Gen-2.5-High, PBR, 150K Triangle, no high pack). About 12.5 credits and 20 to 25 minutes.
3. Generators blur fabric and garble lettering. Add the shoe to `SHOES` (weaves, matched to the photos) and `LOGOS` in `scripts/restore-fabric.mjs`, using `scripts/view-model.mjs` to find logo positions, then run:
   - `node scripts/restore-fabric.mjs <shoe> raw.glb final.glb`
4. Export both versions, then set `model` and `rackModel` in `src/data/products.ts`:
   - `node scripts/optimize-model.mjs final.glb public/models/<shoe>.glb 3072`
   - `node scripts/optimize-model.mjs final.glb public/models/<shoe>-rack.glb 768 15000`
   - Sourbomb only, for the hero: `node scripts/optimize-model.mjs final.glb public/models/sourbomb-hero.glb 2048 70000`

Intricate fabric such as lace can't be drawn as a pattern. Generate those with `high_pack: true` (4K textures, 38 credits) and project the fabric from the clean side view: see `PHOTOS` in `scripts/restore-fabric.mjs` (Peach Please and Frostbite are the examples).

## Payments later
`src/store/cart.ts` is the only place to change. Swap `add`/`setQty` for Shopify Storefront API cart mutations (the live site runs on Shopify) or a Stripe Checkout session, and hook up the Checkout button in `CartDrawer.tsx`.
