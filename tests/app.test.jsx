// The real decoder needs a browser, so here we swap it for a fake and test
// everything around it: the queue, the statuses, the buttons, the announcements.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
afterEach(() => { cleanup(); localStorage.clear(); });
import { render, screen, waitFor, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../src/lib/convert.js', async (orig) => {
  const real = await orig();
  return {
    ...real,
    convertFile: vi.fn(async (file, { format }) => {
      if (file.name.startsWith('fake')) {
        const e = new Error('This file is not a HEIC photo, so I left it alone.');
        e.code = 'not-heic';
        throw e;
      }
      return {
        blob: new Blob(['x'.repeat(100)]),
        name: real.outputName(file.name, format),
        width: 4032,
        height: 3024,
        thumb: new Blob(['t']),
        beforeCrop: new Blob(['b']),
        crop: { sx: 0, sy: 0, size: 10 },
      };
    }),
  };
});

const saved = [];
vi.mock('../src/lib/saveFile.js', () => ({
  saveFile: vi.fn(async (blob, name) => {
    saved.push(name);
    return { ok: true };
  }),
}));

import App from '../src/App.jsx';
import { convertFile } from '../src/lib/convert.js';

beforeEach(() => {
  saved.length = 0;
  convertFile.mockClear();
  globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
  globalThis.URL.revokeObjectURL = vi.fn();
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
  HTMLDialogElement.prototype.close ??= function () { this.open = false; };
});

const heic = (name) => new File(['data'], name, { type: '' });

describe('Shapeshift', () => {
  it('converts each photo once, in order, and offers a zip', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<App />);
    const input = container.querySelector('input[type=file]');
    await user.upload(input, [heic('IMG_0001.HEIC'), heic('IMG_0002.heic'), heic('fake.heic')]);

    await waitFor(() => expect(screen.getByText('2 of 3 ready')).toBeTruthy());
    expect(await screen.findByText(/Skipped/)).toBeTruthy();
    expect(convertFile).toHaveBeenCalledTimes(3); // StrictMode must not double-start
    expect(screen.getByRole('button', { name: 'Download IMG_0001.jpg' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Download all as zip \(2\)/ }));
    await waitFor(() => expect(saved).toEqual(['shapeshift-photos.zip']));
    await waitFor(() => expect(document.querySelector('[aria-live]').textContent).toMatch(/Saving shapeshift-photos.zip/));
  });

  it('PNG turns the quality slider off and offers a redo', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<App />);
    await user.upload(container.querySelector('input[type=file]'), [heic('IMG_0003.HEIC')]);
    await waitFor(() => expect(screen.getByText('1 of 1 ready')).toBeTruthy());

    await user.click(screen.getByRole('radio', { name: /PNG/ }));
    expect(screen.getByRole('slider').disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Redo with these settings' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Download IMG_0003.png' })).toBeTruthy());
    expect(convertFile).toHaveBeenLastCalledWith(expect.anything(), { format: 'png', quality: 90 });
  });

  it('display options are real toggle buttons', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const calm = screen.getByRole('button', { name: /Calm/ });
    expect(calm.getAttribute('aria-pressed')).toBe('false');
    await user.click(calm);
    expect(calm.getAttribute('aria-pressed')).toBe('true');
    expect(container.firstChild.className).toContain('calm');
  });

  it('Remove takes one photo out and says so', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<App />);
    await user.upload(container.querySelector('input[type=file]'), [heic('IMG_0004.HEIC'), heic('IMG_0005.HEIC')]);
    await waitFor(() => expect(screen.getByText('2 of 2 ready')).toBeTruthy());
    await user.click(screen.getByRole('button', { name: 'Remove IMG_0004.HEIC' }));
    const list = screen.getByRole('list');
    expect(within(list).queryByText('IMG_0004.HEIC')).toBeNull();
    await waitFor(() => expect(document.querySelector('[aria-live]').textContent).toBe('Removed IMG_0004.HEIC.'));
  });
});
