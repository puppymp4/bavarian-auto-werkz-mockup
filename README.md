# Bavarian Auto Werkz - concept redesign

Spec homepage for Bavarian Auto Werkz, a family-owned BMW and European specialist in Fresno, CA.
Built by Rift Media. Not the business's official site.

- Phone: (559) 570-4201
- Email: bavarian.autowerkz@gmail.com
- Current site: https://bavarianautowerks.com/

## Design

One homepage at `/`: the "Bay" design. Workshop charcoal, Archivo, deep BMW blue accent,
full-bleed photography, sticky Call / Book bar on phones. Old `/concepts/...` links redirect to `/` (`vercel.json`).

Features (`assets/shared.js`): corrected E85 mixer (fill-to-full math), fault code lookup
(the shop's own code list, rendered as text), open/closed status from published hours, mobile menu, booking form.

The earlier three-design showcase (cover page + designs 1-3) is kept at git tag `three-designs`.

## Placeholders

- The booking form does not send anywhere yet (concept preview message on submit). The live site posts to Formspree.
- No street address: the shop does not publish one.
- `noindex` on every page, plus a concept disclosure in every footer.

## Stack

Static HTML, CSS and one small script. No build step.

## Local preview

Any static server from this folder, for example `npx serve .`, then open http://localhost:3000.
Paths are root-relative (`/assets/...`), so opening the file directly will not load styles.
