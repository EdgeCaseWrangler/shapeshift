# Third-party notices

Shapeshift's own code is MIT licensed (see LICENSE). It uses these libraries,
which keep their own licenses.

## heic-to 1.6.7 (LGPL-3.0-or-later)

- What it does here: decodes HEIC photos in the browser.
- Source: https://github.com/hoppergee/heic-to
- License text: `public/licenses/heic-to-LICENSE.txt` (shipped with the app at `licenses/heic-to-LICENSE.txt`)
- It bundles **libheif** (LGPL-3.0, https://github.com/strukturag/libheif) and
  **libde265** (LGPL-3.0, https://github.com/strukturag/libde265), compiled to WebAssembly.
- How Shapeshift respects the LGPL: heic-to is used unmodified, and the build
  keeps it in its own file (`assets/heic-to-*.js`, see `vite.config.js`). Anyone
  can replace that file with their own build of heic-to and the app still works.

## JSZip 3.10.2 (MIT or GPL-3.0; used under MIT)

- What it does here: builds the "Download all as zip" file.
- Source: https://github.com/Stuk/jszip
- License text: `public/licenses/jszip-LICENSE.txt`

## React and React DOM 19 (MIT)

- Source: https://github.com/facebook/react

## Fonts (SIL Open Font License 1.1), via Fontsource

- Bagel Fat One, Nunito, Atkinson Hyperlegible
- Source: https://fontsource.org

## About HEVC patents (not legal advice)

HEIC photos are compressed with HEVC, which is covered by patents held by
several patent pools. Using a decoder on your own computer for your own photos
is very low risk. Offering a public tool to many people carries a small, real
risk, so check before making Shapeshift public or charging for it.
