import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { outputName, looksLikeHeic } from '../src/lib/convert.js';
import { uniqueNames, makeZip } from '../src/lib/zip.js';
import { formatBytes } from '../src/lib/format.js';

describe('outputName', () => {
  it('swaps the extension, any case', () => {
    expect(outputName('IMG_1234.HEIC', 'jpg')).toBe('IMG_1234.jpg');
    expect(outputName('beach.heif', 'png')).toBe('beach.png');
  });
  it('keeps dots inside the name', () => {
    expect(outputName('trip.day2.heic', 'jpg')).toBe('trip.day2.jpg');
  });
  it('never makes an empty name', () => {
    expect(outputName('.heic', 'jpg')).toBe('photo.jpg');
  });
});

describe('looksLikeHeic', () => {
  it('accepts by name or by type', () => {
    expect(looksLikeHeic({ name: 'a.HEIC', type: '' })).toBe(true);
    expect(looksLikeHeic({ name: 'a', type: 'image/heif' })).toBe(true);
    expect(looksLikeHeic({ name: 'a.jpg', type: 'image/jpeg' })).toBe(false);
  });
});

describe('uniqueNames', () => {
  it('numbers repeats so nothing is overwritten in the zip', () => {
    expect(uniqueNames(['a.jpg', 'A.jpg', 'a.jpg', 'b.jpg'])).toEqual(['a.jpg', 'A (2).jpg', 'a (3).jpg', 'b.jpg']);
  });
});

describe('makeZip', () => {
  it('puts every photo in, with unique names', async () => {
    const zip = await makeZip([
      { name: 'IMG_0001.jpg', blob: new Blob(['one']) },
      { name: 'IMG_0001.jpg', blob: new Blob(['two']) },
    ]);
    const back = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(Object.keys(back.files).sort()).toEqual(['IMG_0001 (2).jpg', 'IMG_0001.jpg']);
    expect(await back.file('IMG_0001 (2).jpg').async('string')).toBe('two');
  });
});

describe('formatBytes', () => {
  it('reads like a person', () => {
    expect(formatBytes(500)).toBe('500 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(3.5 * 1024 * 1024)).toBe('3.5 MB');
  });
});
