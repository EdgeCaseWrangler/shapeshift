// convert.js: turns one HEIC photo into a JPG or PNG.
//
// Why it works this way:
// 1. heic-to/csp decodes the HEIC inside its own Web Worker, so the page
//    stays responsive while a big 12-megapixel photo is crunched. We use the
//    "csp" build because the default build uses `new Function`, which strict
//    pages (like a private Claude page) block. Same library, safer wiring.
// 2. We ask heic-to for a raw ImageBitmap (pixels only) and do the encoding
//    ourselves with a canvas. That gives us one decode per photo, and the
//    canvas re-encode is also what strips every bit of metadata (EXIF, GPS,
//    camera model, date). A canvas only knows pixels, so nothing else survives.
// 3. libheif applies the photo's rotation and mirroring while decoding, so the
//    pixels come out the right way up. If we kept EXIF and it still said
//    "rotate 90", some viewers would rotate it twice. Removing all details
//    avoids that bug for free.
import { isHeic, heicTo } from 'heic-to/csp';

export const FORMATS = {
  jpg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPG' },
  png: { mime: 'image/png', ext: 'png', label: 'PNG' },
};

const THUMB_MAX = 360; // px, longest side of the list thumbnail
const CROP = 320; // px, size of the 100% zoom crop used for before and after

/** Make a canvas we can draw on. OffscreenCanvas is faster where it exists. */
function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** canvas -> Blob, for both canvas kinds. */
function canvasToBlob(canvas, mime, quality) {
  if (canvas.convertToBlob) return canvas.convertToBlob({ type: mime, quality });
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('The browser could not encode this image.'))),
      mime,
      quality,
    ),
  );
}

/**
 * Draw a bitmap (or part of it) and encode it.
 * JPG has no transparency, so we paint white first. Without that, any
 * transparent pixels would turn black, which looks like a broken photo.
 */
async function encode(bitmap, mime, quality, { sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height, dw = sw, dh = sh } = {}) {
  const canvas = makeCanvas(dw, dh);
  const ctx = canvas.getContext('2d');
  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dw, dh);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, dw, dh);
  return canvasToBlob(canvas, mime, quality);
}

/** "IMG_1234.HEIC" -> "IMG_1234.jpg" */
export function outputName(name, ext) {
  const base = name.replace(/\.(heic|heif)$/i, '');
  return `${base || 'photo'}.${ext}`;
}

/** Also accept files by extension, because some phones send HEIC with a blank type. */
export function looksLikeHeic(file) {
  return /\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/i.test(file.type);
}

/**
 * Convert one file.
 * @param {File} file
 * @param {{format: 'jpg'|'png', quality: number}} settings quality is 1..100
 * @returns {Promise<{blob: Blob, name: string, width: number, height: number,
 *   thumb: Blob, beforeCrop: Blob, crop: {sx:number, sy:number, size:number}}>}
 */
export async function convertFile(file, { format, quality }) {
  // Check the bytes, not just the name. A file renamed to .heic that is
  // really a JPG would otherwise give a confusing decoder error.
  if (!(await isHeic(file))) {
    const err = new Error('This file is not a HEIC photo, so I left it alone.');
    err.code = 'not-heic';
    throw err;
  }

  const fmt = FORMATS[format];
  const q = Math.min(100, Math.max(1, quality)) / 100;
  const bitmap = await heicTo({ blob: file, type: 'bitmap' });

  try {
    const { width, height } = bitmap;
    const blob = await encode(bitmap, fmt.mime, q);

    const scale = Math.min(1, THUMB_MAX / Math.max(width, height));
    const thumb = await encode(bitmap, 'image/png', undefined, {
      dw: Math.round(width * scale),
      dh: Math.round(height * scale),
    });

    // "Before" is a lossless 100% crop from the middle of the photo. The
    // "after" crop is cut from the real output file later, so the compare
    // shows what the quality slider actually did, not a guess.
    const size = Math.min(CROP, width, height);
    const crop = { sx: Math.floor((width - size) / 2), sy: Math.floor((height - size) / 2), size };
    const beforeCrop = await encode(bitmap, 'image/png', undefined, {
      sx: crop.sx, sy: crop.sy, sw: size, sh: size, dw: size, dh: size,
    });

    return { blob, name: outputName(file.name, fmt.ext), width, height, thumb, beforeCrop, crop };
  } finally {
    // An ImageBitmap of a 12 MP photo is about 48 MB of memory. Closing it
    // right away is what lets you convert 50 photos without the tab crashing.
    bitmap.close();
  }
}

/** Cut the same crop out of the converted file, for the "after" side. */
export async function cropFromOutput(blob, crop) {
  const bmp = await createImageBitmap(blob, crop.sx, crop.sy, crop.size, crop.size);
  try {
    return await encode(bmp, 'image/png');
  } finally {
    bmp.close();
  }
}
