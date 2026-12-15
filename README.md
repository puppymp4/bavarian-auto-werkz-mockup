# Bavarian Auto Werkz - concept redesign

Spec homepage concepts for Bavarian Auto Werkz, a family-owned BMW and European specialist in Fresno, CA.
Built by Rift Media. Not the business's official site.

- Phone: (559) 570-4201
- Email: bavarian.autowerkz@gmail.com
- Current site: https://bavarianautowerks.com/

## Concepts

| Path | Concept | Ground / type / accent |
|---|---|---|
| `/` | Cover | "Your homepage, three ways." Links to designs 1-3, asks for a 1, 2 or 3 reply |
| `/concepts/a/` | 1, Manual | Paper and ink, Barlow + Barlow Condensed, BMW blue, all-sharp |
| `/concepts/b/` | 2, Bay | Workshop charcoal, monochrome (bone CTAs, no accent colour), Archivo medium, cinematic hero band, fader sliders |
| `/concepts/c/` | 3, Diagnose | White and graphite, Satoshi, warning-light red, tool-first |

All three share identical facts, the shop's own photos, and `assets/shared.js`:
corrected E85 mixer (fill-to-full math), fault code lookup (the shop's own code list, rendered as text),
open/closed status from published hours, mobile menu, booking form.

## Placeholders

- The booking form does not send anywhere yet (concept preview message on submit). The live site posts to Formspree.
- No street address: the shop does not publish one.
- `noindex` on every page, plus a concept disclosure in every footer.

## Stack

Static HTML, CSS and one small script. No build step.

## Local preview

Any static server from this folder, for example `npx serve .`, then open http://localhost:3000.
Paths are root-relative (`/assets/...`), so opening the file directly will not load styles.
