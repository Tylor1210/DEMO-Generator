# Local product studio

Run `npm ci` and `npm ci --prefix template` once. From the project root run `npm run studio`, then open [the studio](http://127.0.0.1:5183/). Choose a packaging shape that fits the store. For mixed catalogs try Photo. Open the two renderers at the same size and compare the initial view, story, and shop. The regular web form on port 5184 still expects the Cloudflare Worker.

The studio runs existing intake and collection, then uses up to five named catalog images in a local-only view with neutral copy. Shape selection applies to the entire preview. It skips AI, fact verification, and production publishing. It writes a new proof under gitignored runs/ and demos/ each time. The partial manifest can still say running after collection. The studio does not expire those local files. It contacts the store and may load fonts. Sites that block collection or expose no structured product photos may not work. Try a packaged-goods store with single-product photos against a plain background.

## Local comparison

The original build lives in ignored docs/phase2/baseline. It is served at 127.0.0.1:5185 when present. To reproduce it in a clean checkout with these lockfiles, run the following before starting the studio.

```sh
old=$(mktemp -d)
git archive e84d94b template | tar -x -C "$old"
npm ci --prefix "$old/template"
npm run build --prefix "$old/template"
mkdir -p docs/phase2/baseline
cp -R "$old/template/dist/." docs/phase2/baseline/
```

The [Culture Pop study](http://127.0.0.1:5183/d/studio-culture-pop) uses the existing example's copy with five matching product photographs and the collected site logo. It is a locally curated rendering fixture. The original example URL remains available for missing-art testing. The study appears on the form when demos/studio-culture-pop/config.json exists. Photos, preview configs, [comparison screenshots](phase2/comparison/) and baseline binaries stay local. A fresh URL run may select different flavors. Compare against [the brand catalog](https://drinkculturepop.com/). OLIPOP was tested through the form without manual image selection.

## Phase 2 assessment

The audit scored two examples without artwork at 74. For a fairer visual comparison, the two columns below use identical Culture Pop photographs on the original and updated renderer. These are subjective weighted points, not production results.

| Dimension | Original | Updated | Evidence |
|---|---:|---:|---|
| Geometry /20 | 15 | 17 | Rolled lip, shaped foot, stamped tab and shoulder. Tab finish still looks dark. |
| Surface /20 | 14 | 17 | Shoulder now carries the top lettering. Reflections compete less with the photographed highlights. Baked glare remains. |
| Motion /15 | 10 | 13 | At 32% travel the blank back is replaced by the recognizable front. Side-to-side movement still repeats. |
| Direction /15 | 11 | 12 | Larger hero and softer contact shadow. Some rear products are obscured. |
| Brand /10 | 8 | 9 | Original artwork and fruit mark remain visible. Side print and exact dimensions need full artwork. |
| Typography /10 | 9 | 9 | Same type system. Small disclosure still deserves review. |
| Mobile /5 | 4 | 4 | Tablet slot and phone disclosure are clear. Limited space above the raised tab. |
| Performance and access /5 | 4 | 4 | Reduced motion, product detail, cart and Escape tested. Physical devices outstanding. |
| Total | 75 | 85 | B, below the 87 release goal |

[Original hero](phase2/comparison/5185studio-culture-pop-1440-3d-hero.jpg) · [updated hero](phase2/comparison/5183studio-culture-pop-1440-3d-hero.jpg) · [original story](phase2/comparison/5185studio-culture-pop-1440-3d-32.jpg) · [updated story](phase2/comparison/5183studio-culture-pop-1440-3d-32.jpg) · [tablet](phase2/comparison/5183studio-culture-pop-768-3d-hero.jpg) · [phone](phase2/comparison/5183studio-culture-pop-390-3d-hero.jpg)

Chrome 159 headless, Apple M1 Metal, DPR 1, localhost. One fresh context per sample using the [audit probe](audit/capture.mjs) with the two studio URLs and 3.1 s of sampling after has-3d. [Measurements](phase2/comparison/optimized.log) for 1440×900 show same-origin bytes 736,380 → 738,511, first WebGL draw 1,147 → 888 ms, settled median 16.7 → 16.7 ms and p95 16.7 → 16.8 ms. A single pair cannot establish a startup improvement. Draw calls 18 → 16, triangles 13,826 → 24,262, net texture handles 13 → 13. Height-based can UVs increase generated texture height. Five RGBA8 labels with mipmaps are roughly 59 MiB at desktop resolution before stretch. The browser also retains source pixels and cutouts. Combined gzip JS 380.32 → 382.42 kB. No WebGPU comparison or physical-phone benchmark.

No new model stage, paid dependency or per-product generation code. The verifier reads signals and can restore a missing photo from a unique exact product name. That may add storage, reads and delivery bytes. No production cost delta was measured. Prioritize physical-phone profiling, validating fit on difficult photos and refining the metal and shadow before expanding categories. Complete wraps are assumed for uploaded label art. Single views cannot reproduce unseen surfaces.

## Follow-up changes

The phase 2 screenshots and scores above predate restored can spins. Cans now turn once between story sections, including when only a front photo is available. In that case the reverse is a color sampled from the product. No rear text is synthesized. On phones the turn finishes earlier to keep the product visible between cards. Reduced-motion visitors still see the static view.

The full pipeline now omits the intake email field when assembling model prompts and masks recognizable email addresses in text before saving prompts or sending model requests. Lead storage and existing historical records are unchanged. The local studio only runs intake and collection. Run `npm test` to exercise prompt privacy without paid inference.

### Optional demonstration back

For the local Culture Pop study, the supplied sample lives at `template/src/demo-backs/drinkculturepop.com.avif`. This directory's AVIF files are gitignored. A build includes any matching files present on disk as public static assets, so only place artwork intended for display there. A clean checkout without the sample falls back to the original solid reverse. Rebuild after adding or removing a file.

The sample is selected by exact config domain and used on cans without full label artwork. Its print is illustrative across flavors. The demo banner identifies it as a sample. No nutrition values are added to the generated brand config or product claims.
