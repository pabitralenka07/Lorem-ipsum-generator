export type ExportFormat = 'plain' | 'html' | 'markdown';

const FORMAT_METADATA: Record<ExportFormat, { extension: string; mimeType: string }> = {
  plain: { extension: 'txt', mimeType: 'text/plain;charset=utf-8' },
  html: { extension: 'html', mimeType: 'text/html;charset=utf-8' },
  markdown: { extension: 'md', mimeType: 'text/markdown;charset=utf-8' },
};

/**
 * Triggers a client-side file download for generated Lorem Ipsum output.
 */
export function downloadGeneratedText(content: string, format: ExportFormat): void {
  const { extension, mimeType } = FORMAT_METADATA[format];
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `lorem-ipsum.${extension}`;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Revoke asynchronously so browsers finish initiating the download first.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);
}
