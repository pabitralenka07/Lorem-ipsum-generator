import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyTextToClipboard } from './clipboard';

describe('copyTextToClipboard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns an error when given empty text', async () => {
    const result = await copyTextToClipboard('');
    expect(result).toEqual({ ok: false, error: 'Nothing to copy.' });
  });

  it('uses navigator.clipboard.writeText when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const result = await copyTextToClipboard('Lorem ipsum');
    expect(result).toEqual({ ok: true, method: 'clipboard-api' });
    expect(writeText).toHaveBeenCalledWith('Lorem ipsum');
  });

  it('falls back to document.execCommand when Clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    });

    const result = await copyTextToClipboard('Fallback copy text');
    expect(result).toEqual({ ok: true, method: 'exec-command' });
    expect(execCommand).toHaveBeenCalledWith('copy');
  });
});
