# DEMO-Generator · local experience audit

15 December 2026 · phases 0, 0B and 1 · baseline `23a1627` · clean master at start

**Decision requested. Approve a WebGL can study with a front-facing label, restrained reflections and a layout that reserves space for the product.** Keep the production renderer and pipeline unchanged until paired captures prove a gain. The biggest opportunity is keeping a recognizable product in view. A renderer migration cannot recover missing artwork or fix collisions between DOM and canvas.

The owner rated existing output C+. My provisional score for these two **artwork-free fixtures** is **74/100 (C)**. They demonstrate the fallback and cannot establish the quality of real customer imagery. At tablet width the product covers parts of the text. That alone blocks release of a premium revision. No prototype, after score, paid generation, deployment or production data access occurred.

## Try a new business locally

From the repository root with the installed dependencies, substitute a public store URL. A packaged-goods shop with accessible product pages is a useful test. A services site may have no eligible products.

```sh
MODEL_PROVIDER=manual npm run pipeline -- --url https://example.com --to 02_collect
```

This contacts the website, respects collection checks and stops before inference. Inspect `runs/<id>/stages/02_collect/output/{site.md,signals.json}` for actual products, quotes and images. A deliberately partial run can say running after the CLI exits. If blocked, use permitted pasted product information and images on a fresh run. Never claim ownership of a random company.

```sh
MODEL_PROVIDER=manual npm run pipeline -- --run <id> --from 03_brief
```

Replace angle-bracket placeholders before running. Manual mode pauses for each request. Ask the coding assistant to “answer the pending pipeline requests” per CLAUDE.md, then **prefix every printed resume command with MODEL_PROVIDER=manual**, including approval. The default provider may bill. Repeat until published locally. Use the slug from `06_publish/output/publish.json` at `http://localhost:5182/d/<slug>` even if the CLI prints a public host. The preview server reads local files. Restart with `npm run serve --prefix template` after a build. The web dev form proxies to a separate Worker on 8787 and is not a manual CLI frontend.

## What a visitor sees

![Culture Pop at rest](settled.jpg)

| Same moment | Beverage | Skincare |
|---|---|---|
| Desktop launch | [Mid-fade on cold start](culture-pop-1440-3d-hero.jpg) | [Jar and lineup](bubble-1440-3d-hero.jpg) |
| 32% of scroll travel | [Blank can back](culture-pop-1440-3d-32.jpg) | [Blank jar back](bubble-1440-3d-32.jpg) |
| 78% | [Pack cards](culture-pop-1440-3d-78.jpg) | [Routine cards](bubble-1440-3d-78.jpg) |
| End | [Pack builder](culture-pop-1440-3d-100.jpg) | [Routine builder](bubble-1440-3d-100.jpg) |
| Phone | [Hero](culture-pop-390-3d-hero.jpg) · [Offer](culture-pop-390-3d-78.jpg) | [Hero](bubble-390-3d-hero.jpg) · [Offer](bubble-390-3d-78.jpg) |
| Fallback | [Reduced motion](culture-pop-390-reduce-hero.jpg) | [Forced static](bubble-1440-static-hero.jpg) |

![Portrait tablet showing the text collision](culture-pop-768-3d-hero.jpg)

### Scorecard

Subjective weighted points, one combined baseline. There is no measured previous breakdown. Regrade with the same assets, poses and rubric after approval.

| Dimension | Points | Evidence and consequence |
|---|---:|---|
| Realism and geometry | 15/20 | Recognizable silhouettes and a formed base. Chrome-like shoulder and blunt lid edges lose fine manufacturing cues. The can tab is a circular torus, not a modeled opening and rivet. |
| Materials, textures, lighting | 14/20 | Readable color separation, stark black and white shoulder bands, similar broad glossy highlights on jar and can, weak grounding away from pedestal. |
| Motion | 10/15 | Products follow the cards and move into detail. Both brands lose their names during repeated full turns. |
| Art direction | 11/15 | Clear hero hierarchy and distinct palettes. Same floating arc, target-like pedestal, glow and shop sequence for both. |
| Brand accuracy | 7/10 | Names and colors carry through from config. The fallback typesets a pack size on one can and turns a filter tag into a sticker. No original label comparison possible. |
| Type and layout | 9/10 | Distinct condensed and rounded headlines, strong CTA hierarchy, small disclaimers and cramped long product names. |
| Mobile | 4/5 | Phone primary actions visible. Can overlaps the model disclaimer, and Bubble's secondary action meets a background bottle. Tablet collision is a separate release veto. |
| Performance and accessibility | 4/5 | Stable short settled samples, static alternatives, working Escape. Cold reveal and physical phone behavior remain concerns. |

**Observed shopping path.** In Chrome, Tab reached the TyCodes credit. The primary CTA led to the shop, the first card opened [details](detail.jpg), Add updated the count to one, the [cart](cart.jpg) showed $29.99 and Escape removed the page lock. No checkout, report or booking was sent. [Unavailable demo](missing-390-3d-hero.jpg) gives a recovery link. [Homepage](home-1440-3d-hero.jpg) is the dev frontend without a Worker, so the empty preset area does not establish production behavior. Full keyboard traversal, screen readers, real touch, slow networks, context loss and successful form-to-reveal remain unverified.

## Architecture and causes

- **Factory.** Root guidance, BUILD_PROMPT, workspace L0/L1 and six Inputs/Process/Outputs contracts drive the registry and runner. Each run has staged files, assembled prompts and a manifest. CLI uses disk. Worker serves the React site, API and inlined demo config, Workflow runs stages with retries and review gates, R2 holds files, D1 holds run state, events and timings. Keep the separation between evidence and the shared template.
- **01–02.** Intake normalizes URLs, checks site eligibility, robots and uploads. Collection budgets eight HTML pages plus separate catalog, stylesheet and image requests. It parses JSON-LD, Shopify data, brand signals and quotable site text. Short pages set needsRender. No consumer of that flag was found despite the Browser Run reference in the contract. JS-heavy stores are a risk for random URL tests.
- **03–04.** Mid-tier brief selects products, evidence and four objection beats. Mid-tier config uses structured output and Zod with one validation retry and a schema rejection fallback. **05–06.** Evidence, prices, contrast, font and asset checks plus conditional cheap adjudication. Heavy drops trigger review. Publish copies assets, rewrites references and writes config and metadata. Default TTL 30 days. Preserve honesty rules and concept labels.
- **Conversion.** Home accepts optional files and names. Build polls real stages but interpolates up to 90% of a running stage using seed durations or rolling medians from up to 50 samples. Label ETA as estimated. Keep actual completion authoritative. Demo batches events including section/depth, cart, checkout and booking clicks. Explicit variant overrides or opt-in ab=1 persist a split. Analyze actual page_mode alongside assignment because fallback changes exposure. Booking depends on configured URL and can prompt at 25 seconds, offer or desktop exit. A click cannot establish a completed booking. Measure example → submission → ready → open → consultation with aggregate counts and avoid extra personal data.
- **Geometry.** Cached lathe profiles and label bands cover bottle, dropper, jar, tube, can, tub and photo slab. The can is 1.22 × 0.66 with 96 radial segments. More radial segments alone would leave the sparse shoulder profile intact. Add profile control points, rolled seams, lid recess and stamped hardware. Keep dimensions and label limits together to avoid drift between shapes.js and shapeSpecs.js.
- **Lighting.** Stage3D uses a fixed 35° camera, neutral tone mapping, antialiasing and DPR 1–1.75. Scene uses ambient 0.7, two directionals, four Lightformers and a one-frame 256 environment. Product applies clearcoat 0.8 to body and label, 0.6 to cap, with metal roughness 0.22. The radial shadow is a painted approximation. Separate printed surface from bare metal before adding lights.
- **Asset fidelity.** Both example configs lack image, photo and label art. makeLabel draws a gradient, trim, fitted text and tag. Uploaded art bypasses reconstruction. photo.js estimates dominant background, measures spans, accepts stretch 0.6–1.8, projects ±70° by sine and blends into a sampled back. A failed fit can become a cutout with counter-rotation or retain the synthetic label. Tilt, glare, occlusion and patterned backgrounds need real fixtures. A mapped front does not justify a full revolution. Distortion is a risk inferred from code, not observed in these examples.
- **Composition.** GSAP writes scroll state, Lenis smooths desktop, R3F damps transforms. Each beat interval adds 2π yaw. CSS stacks at ≤760px while Scene centers for any portrait aspect. At 768×1024 those rules disagree. Use the measured hero slot like the existing card anchors. The horizontal desktop track also increases document scrollWidth by 1,436px under hidden overflow. Test keyboard focus across the pinned track before calling it a clipping bug.
- **Fallback.** Static first, lazy 3D after load and idle, up to two seconds for fonts. onCreated plus one animation frame signals readiness before verified visible product pixels. The capability probe accepts WebGL1 even though [Three WebGLRenderer requires WebGL2](https://threejs.org/docs/pages/WebGLRenderer). Add a WebGL2-only gate, failure boundary and context recovery. Hardware hints choose once. There is no measured frame feedback.

## Measured baseline

Node 24.14.1. Three 0.180.0, Fiber 9.3.0, Drei 10.7.6, React/DOM 19.1.1, GSAP 3.13.0, Lenis 1.3.11, Vite 7.1.7, React plugin 5.0.4. Root Anthropic SDK 0.134.0, htmlparser2 12.0.0, Zod 4.6.7, TypeScript 7.0.2, Vitest 5.0.4, Wrangler 4.151.0. Both Vite builds, workspace bundling, root and Worker typechecks and 29 tests in four suites passed. Tests cover contracts, factory sync, costs and helpers. They cannot certify pixels or the deployed Workflow.

**Build sizes** in decimal kB raw / gzip. Template entry JS 359.98 / 123.68, lazy Stage3D 929.08 / 256.64, CSS 20.05 / 5.09. Combined JS 1,289.06 / 380.32. Generator JS 201.77 / 64.03, CSS 8.19 / 2.50. Shared code is already split. No per-brand image payload in these fixtures.

[Raw samples](metrics.txt) · Chrome 159.0.8154.59 headless, ANGLE Metal Apple M1, localhost production template, DPR 1, one fresh context per row. Phone and tablet emulate touch and viewport only. Values in ms except bytes and counts.

| View | Same-origin bytes first / reload | FCP | Stage3D resource | First GL draw | Settled draw calls / triangles | Frame median / p95 (n) |
|---|---:|---:|---:|---:|---:|---:|
| Culture 1440×900 | 390812 / 4193 | 2860 | 25.4 | 3319 | 18 / 13826 on reload | 16.7 / 16.7 (123 reload) |
| Bubble 1440×900 | 390122 / 3812 | 56 | 20.8 | 694 | 19 / 15390 | 16.7 / 16.7 (132) |
| Culture 768×1024 | 390503 / — | 44 | 28.9 | 524 | 18 / 13826 | 16.7 / 16.7 (156) |
| Culture 390×844 | 390503 / — | 128 | 23.7 | 821 | 18 / 13826 | 16.7 / 16.7 (142) |
| Bubble 390×844 | 390122 / — | 280 | 22.7 | 922 | 19 / 15390 | 16.7 / 16.7 (135) |
| Culture reduced / Bubble static | 133564 / 133183 respectively, first only | 92 / 56 | — | — | 0 | — |

Cold Culture had a 1,350 ms interval and insufficient settled frames. Reload first draw was 476 ms, Bubble 483 ms. Investigate font/network and shader startup separately before assigning cause. TransferSize excludes external fonts. Resource duration excludes parsing and compilation. First draw can be an environment pass. The probe counts connected WebGL2 canvas drawArrays/drawElements and TRIANGLES, skips the first four intervals for percentiles and reports last sampled draws. It measures draw-bearing RAF intervals, not GPU completion or scroll FPS. Net texture creates minus deletes were 13 per 3D sample, including internal resources. Estimated five distinct RGBA8 can labels with mipmaps at 2048×1011 cost about 53 MiB, or 13 MiB at half dimensions. This excludes duplicates, multisampling, environment and driver overhead. No total VRAM measurement.

### Economics and unknowns

No runs, ledger or published demos locally. No production queries. Mean, median, p95, stage dollars, billed attempts, tokens, duration, storage, failure and retry rates are **unknown**. The normal path plans two model requests plus zero or one verification batch before retries. Configured USD per million input/output in pipeline/costs.ts are Sonnet 5.5 2/10, Haiku 5.5 0.10/0.50 and unused strong Opus 5.5 4/20. These are repository estimates, not verified provider prices. The adapter combines cache reads and writes with input. Reconcile with billing before decisions.

**Cap risk.** Worker deps use R2Store. reserveSpend and settleSpend each read and rewrite the daily object independently. Concurrent reservations can lose updates. The $5 configured daily guard and 40-run limit are separate. Estimated input plus margin is also not a guaranteed ceiling. Use atomic conditional reservations with idempotent settlement by attempt and original UTC day. Test simultaneous calls and midnight rollover. Workflow allows four collection retries and two per other step. Schema fallback, repeated stages and ambiguous failed requests can distort totals.

| Cost center | Expected effect of proposed client-only study | Verify |
|---|---|---|
| Development | One-time geometry, review, device and QA time | Record hours separately |
| AI | Target zero extra calls and tokens | Compare identical prompts and per-attempt usage |
| Worker / Workflow | No new stages planned | Compare CPU, duration and retries |
| Storage | Shared build may grow, no new demo files planned | Count build and run bytes separately |
| D1 | No new rendering writes planned | Measure reads and writes if adding telemetry or atomic ledger |
| Delivery | Extra shared JS or assets on cache miss | Measure cold and warm transfers including fonts and photos |
| Client | More shading or geometry can consume battery and memory | Profile sustained scroll and thermals |
| Failures | Asset or context errors may force fallback | Track retries, fallback and abandoned sessions |

Run `node docs/audit/costs.mjs` from root for aggregate local final manifests, excluding manual-only successes from metered statistics. It uses nearest-rank p95, summed stage time and separate published file totals. Re-runs replace stage history. For a real baseline retain attempt-level usage, timestamps, outcomes and retry reasons. Group by cohort and stage, report terminal failures separately from blocked and pending, compute wall time through publish and divide all variable spend including failures by successful publishes. Compare matched sites across releases. Require explicit approval above 5% average increase. No cost delta can be claimed yet.

## Technology decision

Registry stable tags observed with npm view were [Three 0.187.0](https://www.npmjs.com/package/three/v/0.187.0), [Fiber 9.8.2](https://github.com/pmndrs/react-three-fiber/releases) and [Drei 10.7.9](https://github.com/pmndrs/drei/releases). Review the [Three migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) separately. Pin the current stack for the first comparison to isolate art direction.

Impact, complexity, maintenance and payload changes below are engineering estimates. **0 calls** means no additional generation inference planned. Delivery, runtime and development costs still apply. Licenses refer to code. Verify rights for each asset, font and decoder before distribution.

| Technology and primary source | Problem and visual impact | Complexity / upkeep | Browser and mobile impact | Added generation cost | License | Decision |
|---|---|---|---|---|---|---|
| [Three WebGL2](https://threejs.org/docs/pages/WebGLRenderer), procedural geometry | Form, bevels, UVs, high | Medium / low | Broad modern support, small code, cache by shape and LOD | 0 calls | MIT | First. Profile compileAsync if shader stall confirmed |
| [Physical materials](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) and [PMREM](https://threejs.org/docs/pages/PMREMGenerator.html) | Distinguish paint, metal and polymer, high | Medium / low | Existing imports, extra lobes increase pixel cost | 0 calls | MIT | Standard base, selective coat and roughness normals. Defer transmission, anisotropy and iridescence until justified |
| [Drei environment](https://drei.docs.pmnd.rs/staging/environment) and [contact shadows](https://drei.docs.pmnd.rs/staging/contact-shadows) | Shape reflections and ground the pack, high | Low / medium | Procedural cards avoid HDR transfer. Dynamic shadows add passes | 0 calls | MIT | Tune existing cards, bake static occlusion. Single-frame shadow only for stationary poses |
| [R3F scaling](https://r3f.docs.pmnd.rs/advanced/scaling-performance) | Sustained motion, high on slow devices | Medium / medium | Existing stack, lower pixel load, demand mode needs explicit invalidation | 0 calls | MIT | Measure, then adjust DPR with hysteresis. Pause offscreen. Instance repeated meshes only if draw-bound |
| [WebGPU, TSL and node materials](https://threejs.org/manual/pages/webgpurenderer), [availability](https://developer.mozilla.org/en-US/docs/Web/API/GPU) | Compute effects and portable shaders, low immediate benefit | High / high | WebGPU availability varies, WebGL2 fallback. Separate chunks and shader paths need testing | 0 calls | MIT | Lab only. Existing GLSL ShaderMaterial paths need porting. No measured win here |
| [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), authored GLB, Meshopt, Draco, KTX2/Basis | Complex pumps, texture memory, medium to high | High / medium | Decoder payload and CPU startup. Transcode shared textures per GPU | 0 calls if prebuilt | Loader MIT, verify codecs and art | Author reusable closures offline in Blender if procedural shape fails. Avoid adding decoders for simple cans |
| [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) and workers | Reduce main-thread photo stalls, indirect | Medium / medium | Feature detect, transfer bitmaps, keep Canvas fallback | 0 calls | Browser API | Profile first. Test silhouette confidence and perspective correction before adding WASM, OpenCV or ML model downloads |
| [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) with existing Lenis | Preserve readable poses, high | Low / low | No new library, native touch and reduced motion | 0 calls | [GSAP standard terms](https://gsap.com/community/standard-license/), Lenis MIT | Keep. Check terms again if expanding into a visual animation editor |
| [Playwright](https://playwright.dev/docs/test-snapshots) | Catch collisions and regressions, high QA value | Medium / medium | Development only, pin browser, fonts and motion time | No serving cost | Apache-2.0 | Pair screenshots with layout assertions and physical-device checks |
| [GPT-6 Astra](https://openai.com/index/gpt-6-astra/) and [6.2 Astra](https://developers.openai.com/api/docs/models/gpt-6.2-astra) | Generate profile variants, shader tests and screenshot critiques | Medium / review required | Development only, no browser bundle | Development usage varies | Proprietary | Coding and computer use documented. Exact account access unverified. Local Chrome automation verified independently |

### Proposed reusable design and order

Keep verified config immutable. Derive a per-product plan from shape, proportions, available artwork, fit confidence, palette and motion preference. Resolve a composition slot from the DOM. Feed cached geometry, named surface regions, studio, safe yaw and quality tier into the shared scene and static view. No new model-selected fields. Start with neutral Commercial, cool Arctic for cans and soft Daylight for skincare. Consider Noir, Electric and Editorial only when example evidence supports the choice. Keep brand ink and art in sRGB and calibrate lighting against the source.

Allow full turns only for verified complete wraps. Align multiple photos only where features overlap reliably. For a single front start with ±15–25° yaw and inspect edges. For weak imagery use a constrained cutout. For unusable art clearly identify the concept or request a better photo. Never synthesize unseen claims. Defer bubbles, GPU particles and refraction. Optional chilled droplets should use a subtle reusable normal mask outside key artwork only after the dry can passes.

| Priority | Current limitation → improvement | Expected visual impact | Effort | Performance | Cost |
|---|---|---|---|---|---|
| P0 | Tablet collision → measured hero bounds and text exclusion | Very high | Medium | Recompute on resize and font changes | Client code |
| P0 | Blank turns → asset-aware yaw and readable holds | Very high | Small | Neutral | Client code |
| P0 | Concurrent spend race → atomic ledger and retry accounting | Operational | Medium | DB work | Measure separately before rollout |
| P1 | Generic can → rolled rim, curved shoulder, recess, tab, foot | High | Medium | More triangles, cache | Shared JS |
| P1 | Chrome glare → printed metal, softer studio and grounded base | High | Medium | Balance shader and shadow passes | Shared JS |
| P1 | Weak imagery → fit checks, photo and artwork fixtures | High | Medium | CPU and texture budget | Local QA, existing assets |
| P2 | Cold reveal and fixed DPR → instrument milestones, adaptive resolution, recovery | High on weaker devices | Medium | Lower sustained fill, possible startup work | Client profiling |
| P2 | Repeated layout → category typography, pacing and lighting | High | Medium | Reuse modules | Delivery |
| P3 | Form-first discovery → real previews, honest reveal and aggregate booking funnel | Commercial | Medium | Lazy previews | Measure traffic and event writes |

### First experiment after approval

1. Freeze today's Culture Pop fallback and obtain a permitted front photo and full wrap if available. Keep generated, photo and wrap trials separate. Match inputs, lights for geometry comparisons, FOV, framing, scroll positions and hardware. Compare base A to WebGL B, first changing shape, then finish, then motion. Add isolated WebGPU C only if a specific bottleneck warrants it.
2. Inspect front, quarter and elevated rim views, first reveal, all beats, lineup, detail, cart and reduced-motion still. Repeat on Bubble to catch regressions. Compare source text and silhouette manually. Capture time-aligned frames with a paused clock before enforcing pixel diffs.
3. Require ≥87/100 per representative experience, prefer ≥93. Veto inaccurate branding, blocked CTAs, unreadable disclaimers, focus failures, major stalls and fallback failure regardless of total. Check 320, 390, 760, 768, 820, 1024 and 1440 widths, rotation, long names, missing and noisy imagery, keyboard, reduced motion and WebGL disabled.
4. Target sustained 60 fps desktop and ≥30 fps lower-tier mobile. Proposed p95 intervals ≤20/34 ms after warmup over 30 seconds of scroll. Compare at least five cold and warm loads on matched networks and real iOS and Android hardware. Track visible label time, main-thread tasks, memory after repeated selections and transfer sizes. Start DPR tiers 1/1.5/1.75 with cooldown and separate upgrade/downgrade thresholds. Reject quality oscillation. Do not infer physical phone performance from M1.
5. Resolve the ledger issue before scaling paid traffic. Require a matched cost comparison, no mandatory new inference, no unapproved paid services and no production change without approval. Only then extend to other geometry families, generator homepage, progress and consultation flow.

## Reproduce

Run from root in a separate checkout if retaining the original screenshots. Capture scripts overwrite their own JPEG names. They require installed Chrome. Dev frontend is optional if skipping the home row. No Worker or API credentials required.

```sh
npm ci
npm ci --prefix template
npm ci --prefix web
npm test
npm run typecheck
npm run bundle:workspace
node_modules/.bin/tsc --noEmit -p worker
npm run build --prefix web
npm run build --prefix template
npm run serve --prefix template  # separate terminal
npm run dev --prefix web         # separate terminal
auditdir=$(mktemp -d)
npm install --prefix "$auditdir" playwright@1.65.1
NODE_PATH="$auditdir/node_modules" node docs/audit/capture.mjs
NODE_PATH="$auditdir/node_modules" node docs/audit/shop.cjs
node docs/audit/costs.mjs
```

The capture script waits 3.2 seconds after DOMContentLoaded and samples 0, 32, 78 and 100% of available travel with 1.05 seconds to settle. Different travel distances can show different sections. Live fonts and oscillation vary. The separate shop script captures the settled hero. These are baseline probes, not pixel-perfect automated assertions.
