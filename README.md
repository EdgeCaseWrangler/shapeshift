# Shapeshift ✦

Turn iPhone HEIC photos into JPG or PNG, right in your browser. Nothing is
uploaded anywhere: the photos never leave your device.

- Many photos at once, converted one after another
- Download one, or all of them as a zip
- JPG quality slider (default 90), or PNG for exact pixels
- Before and after view at 100% zoom, so you can see what the slider does
- All details removed: location, date, camera info
- Glitterdeep theme with Calm, Color-blind safe, High contrast and Large text options
- Works with a keyboard and a screen reader. No sound at all.

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # opens a local page, usually http://localhost:5173
npm test           # 11 checks: file names, zip, queue, buttons, toggles
npm run storybook  # each piece on its own, in every state
npm run build      # makes the dist/ folder you can put anywhere
```

## How it is put together

```
src/
  lib/convert.js     HEIC -> pixels -> JPG/PNG (the heart of it)
  lib/saveFile.js    one "save" that works in a Claude page and on your computer
  lib/zip.js         Download all, with duplicate names numbered
  App.jsx            the list, the one-at-a-time queue, announcements
  components/        Header, DisplayOptions, DropZone, Settings, PhotoList,
                     PhotoCard, CompareDialog, Footer (each has a .stories.jsx)
  theme.css          Glitterdeep colors and the four display options
tests/               Vitest checks
```

## Why the code looks the way it does

Each choice below says what it prevents. These are the bugs a tester would go
looking for.

| Choice | What goes wrong without it |
|---|---|
| Use `heic-to/csp`, not plain `heic-to` | The plain build uses `new Function`. Strict pages (like a Claude page) block that, and nothing converts. |
| Ask heic-to for an ImageBitmap and encode with our own canvas | One decode per photo, and full control over JPG vs PNG. A canvas only knows pixels, so EXIF and GPS are gone for certain. |
| Paint white before drawing a JPG | JPG has no transparency. Transparent pixels would turn black. |
| Check the file's bytes with `isHeic`, not just the name | A JPG renamed `.heic` would crash the decoder with a confusing error. Now it says "Skipped" and why. |
| Convert one photo at a time | A 12 MP photo is about 48 MB once decoded. Forty at once can crash a phone browser. |
| `bitmap.close()` right after encoding | Without it, memory piles up until the tab dies around photo 20. |
| Revoke `blob:` URLs when a photo leaves the list | Same idea: each preview holds memory until you let it go. |
| `activeRef` guard in the queue | React's development mode runs effects twice on purpose. Without the guard, every photo converts twice. |
| `saveFile` tries the page's downloads helper, then `<a download>` | A Claude page blocks plain downloads, so Download would silently do nothing. |
| Zip with `STORE` (no compression) | JPG and PNG are already compressed. Compressing again is slow and saves almost nothing. |
| Number duplicate names in the zip | Two `IMG_0001.jpg` files would overwrite each other. |
| A real `<button>` inside the drop zone | Drag and drop doesn't work with a keyboard or screen reader. |
| Native radio group, range slider, `<progress>`, `<dialog>` | Screen readers already understand them. Div-based copies usually announce nothing useful, and hand-made modals forget to trap focus. |
| `aria-pressed` on display options, plus a ✓ mark | A screen reader says "pressed", and the check means color is never the only sign. |
| One polite live region, cleared before each message | Every status is read out, even the same sentence twice in a row. |
| Status words plus icons on every card | Color alone never carries meaning. |
| Before and after use the same 100% crop | Shrunk thumbnails hide exactly the blur a low quality setting causes. |
| `prefers-reduced-motion` turns the sparkle off | Motion can make some people feel sick. |
| Fonts bundled, not loaded from Google | Works offline, and no font server learns you opened it. |
| `base: './'` in `vite.config.js` | The built folder works from any address, not only the site root. |
| heic-to kept in its own build file | That is what the LGPL asks for: anyone can swap in their own build of it. |

## Licenses

Shapeshift's own code: MIT (see `LICENSE`). heic-to, libheif and libde265 are
LGPL-3.0, and JSZip is used under MIT. Details, and a note on HEVC patents, are
in `THIRD_PARTY_NOTICES.md`.

## Later

- A Python batch script (pillow-heif) to convert a whole folder at once.
