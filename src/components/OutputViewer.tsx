import { Check, Copy } from 'lucide-react';
import type { GeneratedOutput, OutputUnit } from '../domain/loremGenerator';
import type { ExportFormat } from '../utils/download';

interface OutputViewerProps {
  output: GeneratedOutput;
  unit: OutputUnit;
  format: ExportFormat;
  copiedAll: boolean;
  copiedBlockIndex: number | null;
  onCopyAll: () => Promise<void>;
  onCopyBlock: (text: string, index: number) => Promise<void>;
}

const FORMAT_LABELS: Record<ExportFormat, string> = {
  plain: 'Plain Text',
  html: 'HTML Markup',
  markdown: 'Markdown',
};

function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count.toLocaleString()} ${count === 1 ? singular : plural}`;
}

/**
 * Displays generated copy with live statistics, per-block copy, and format-aware rendering.
 */
export function OutputViewer({
  output,
  unit,
  format,
  copiedAll,
  copiedBlockIndex,
  onCopyAll,
  onCopyBlock,
}: OutputViewerProps) {
  const { blocks, formattedText, stats } = output;

  return (
    <section className="specimen-card" aria-label="Generated Lorem Ipsum output">
      <div className="specimen-toolbar">
        <div className="stats-bar" aria-label="Text statistics">
          <span className="format-badge">{FORMAT_LABELS[format]}</span>
          {unit === 'lists' ? (
            <span className="stat-pill">{pluralize(blocks.length, 'item')}</span>
          ) : (
            <span className="stat-pill">{pluralize(stats.paragraphs, 'paragraph')}</span>
          )}
          <span className="stat-pill">{pluralize(stats.words, 'word')}</span>
          <span className="stat-pill">{pluralize(stats.characters, 'char')}</span>
          <span className="stat-pill">~{stats.readingTimeMinutes} min read</span>
        </div>

        <button
          type="button"
          className={`toolbar-copy-btn${copiedAll ? ' copied' : ''}`}
          onClick={() => {
            void onCopyAll();
          }}
        >
          {copiedAll ? (
            <>
              <Check size={14} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="specimen-body">
        {format !== 'plain' ? (
          <div className="code-output-wrap">
            <pre className="code-output" data-testid="formatted-code-output">
              <code>{formattedText}</code>
            </pre>
          </div>
        ) : unit === 'lists' ? (
          <ul className="list-output" data-testid="generated-list">
            {blocks.map((item, index) => {
              const isCopied = copiedBlockIndex === index;
              return (
                <li key={`${String(index)}-${item.slice(0, 16)}`} className="list-item-row">
                  <span className="list-bullet" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="paragraph-text">{item}</span>
                  <button
                    type="button"
                    className={`block-copy-btn${isCopied ? ' copied' : ''}`}
                    onClick={() => {
                      void onCopyBlock(item, index);
                    }}
                    aria-label={`Copy item ${String(index + 1)}`}
                  >
                    {isCopied ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="prose-output" data-testid="generated-prose">
            {blocks.map((block, index) => {
              const isCopied = copiedBlockIndex === index;
              return (
                <div key={`${String(index)}-${block.slice(0, 16)}`} className="paragraph-block">
                  <span className="block-index" aria-hidden="true">
                    ¶ {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="paragraph-text">{block}</p>
                  <button
                    type="button"
                    className={`block-copy-btn${isCopied ? ' copied' : ''}`}
                    onClick={() => {
                      void onCopyBlock(block, index);
                    }}
                    aria-label={`Copy ${unit === 'paragraphs' ? 'paragraph' : 'block'} ${String(index + 1)}`}
                  >
                    {isCopied ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
