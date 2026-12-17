# Shape catalog (L3)

The template draws packaging from parameters. There are no per-demo 3D models. Pick the shape closest to the real package; when nothing fits, use `photo`.

| shape | Looks like | Use for |
|---|---|---|
| foodcan | Straight-sided metal food tin with rolled rims | canned soup, canned beans, canned vegetables, canned chili |
| can | 12 oz aluminum drink can | soda, sparkling water, energy drinks, canned cocktails, cold brew cans |
| bottle | tall bottle with a cap | cleansers, toners, shampoo, hot sauce, juice, kombucha bottles, oils |
| dropper | small glass bottle with a dropper | serums, face oils, tinctures, extracts |
| jar | short wide jar with a lid | moisturizers, balms, chili crisp, jams, nut butters, candles |
| tube | squeeze tube with a cap | sunscreen, lotion, toothpaste, gel, condiments in tubes |
| tub | wide plastic tub with a screw lid | protein powder, supplements, greens powder, pre-workout |
| photo | the product photo on a rounded slab | bags of coffee, boxes, apparel, pouches, bars, anything else |

## Rules
- One shape per product. Products in one lineup can mix shapes.
- An uploaded "label artwork" image is wrapped around the shape (`label`). It works best on can, bottle, jar and tub.
- An uploaded "product photo" becomes that product's `image` and keeps its packaging shape. It beats any scraped image.
- If the scraped product image clearly shows a bag, box or pouch, use `photo` with that image.
- `image` should be that product's own front-on product shot. The template unrolls it onto the 3D shape as the label, or shows it as a floating cut-out when it can't, and uses the cut-out on the static page. So the demo looks like the real packaging. Pick the matching product's image, never another product's.
- Colors: `color` is the main package color, `deep` a darker shade for shading and gradients, `ink` the text color on the package (must read on `color`).
