export type CopyResult =
  { ok: true; method: 'clipboard-api' | 'exec-command' } | { ok: false; error: string };

/**
 * Copies text to the system clipboard using the async Clipboard API when
 * available in a secure context, falling back to a temporary textarea
 * selection for older or restricted environments.
 */
export async function copyTextToClipboard(text: string): Promise<CopyResult> {
  if (!text) {
    return { ok: false, error: 'Nothing to copy.' };
  }

  const clipboard =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { clipboard?: Clipboard }).clipboard
      : undefined;

  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(text);
      return { ok: true, method: 'clipboard-api' };
    } catch {
      // Fall through to legacy execCommand fallback.
    }
  }

  if (typeof document === 'undefined') {
    return { ok: false, error: 'Clipboard is unavailable in this environment.' };
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Intentional fallback when Clipboard API is unavailable.
    const succeeded = document.execCommand('copy');
    if (succeeded) {
      return { ok: true, method: 'exec-command' };
    }
    return { ok: false, error: 'Copy command was rejected by the browser.' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to copy to clipboard.';
    return { ok: false, error: message };
  } finally {
    document.body.removeChild(textarea);
  }
}
