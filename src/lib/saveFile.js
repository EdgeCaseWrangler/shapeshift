// saveFile.js: one way to save, wherever Shapeshift runs.
//
// Inside a private Claude page, the frame blocks ordinary downloads for
// safety, so we ask the page's "downloads" helper instead. When you run
// Shapeshift on your own computer (npm run dev), that helper doesn't exist,
// so we fall back to the classic invisible <a download> link.
// If we only did the <a download> trick, the Claude page would silently do
// nothing when you clicked Download, which is the worst kind of bug.

let downloadsPromise;

function getDownloads() {
  if (!downloadsPromise) {
    downloadsPromise =
      typeof window !== 'undefined' && window.claude?.use
        ? window.claude.use('downloads').catch(() => null)
        : Promise.resolve(null);
  }
  return downloadsPromise;
}

// Ask for the helper as soon as the page loads, not on the first click.
// The answer can take a while to arrive, and waiting during a click can make
// the browser treat the save as unrequested and show an extra prompt.
getDownloads();

const FRIENDLY = {
  declined: 'You closed the save window, so nothing was saved.',
  rate_limited: 'Too many saves in a row. Wait a moment and try again.',
  too_large: 'That file is too big to save from here. Try fewer photos per zip.',
  rejected_extension: 'This page is not allowed to save that kind of file.',
};

/**
 * Save a Blob as a file.
 * @returns {Promise<{ok: true} | {ok: false, message: string}>}
 */
export async function saveFile(blob, filename) {
  const downloads = await getDownloads();
  if (downloads) {
    try {
      await downloads.save({ filename, data: blob });
      return { ok: true };
    } catch (e) {
      return { ok: false, message: FRIENDLY[e?.code] || 'The save did not go through. Try again in a moment.' };
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the browser a beat to start the download before freeing the memory.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return { ok: true };
}
