// A made-up photo for stories: a rainbow square drawn as an SVG, so no real
// photo (and no one's private picture) lives in the code.
export const fakeThumb =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs><linearGradient id="g"><stop offset="0" stop-color="#ff6db3"/><stop offset=".5" stop-color="#ffdd4a"/><stop offset="1" stop-color="#5ccbff"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="62" cy="34" r="12" fill="#fff8"/></svg>`,
  );

const file = (name, size = 2_400_000) => ({ name, size });
const result = (name) => ({
  name,
  width: 4032,
  height: 3024,
  blob: { size: 1_150_000 },
  urls: { thumb: fakeThumb, out: fakeThumb },
});

export const sampleItems = [
  { id: 1, file: file('IMG_0001.HEIC'), status: 'done', result: result('IMG_0001.jpg'), used: { format: 'jpg', quality: 90 } },
  { id: 2, file: file('IMG_0002.HEIC'), status: 'working' },
  { id: 3, file: file('IMG_0003.HEIC'), status: 'waiting' },
  { id: 4, file: file('notes.heic', 1600), status: 'skipped', error: 'This file is not a HEIC photo, so I left it alone.' },
  {
    id: 5,
    file: file('broken.heic'),
    status: 'error',
    error: 'I could not read this photo. It may be damaged or use a HEIC feature the decoder does not support.',
  },
];
