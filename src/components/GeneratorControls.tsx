import { Check, Copy, Download, Minus, Plus, RefreshCw } from 'lucide-react';
import { UNIT_CONSTRAINTS, type OutputUnit, type TextDensity } from '../domain/loremGenerator';
import type { ExportFormat } from '../utils/download';

interface GeneratorControlsProps {
  countInput: string;
  validCount: number;
  validationError: string | null;
  unit: OutputUnit;
  format: ExportFormat;
  density: TextDensity;
  startWithClassic: boolean;
  copiedAll: boolean;
  onCountInputChange: (raw: string) => void;
  onStepCount: (delta: number) => void;
  onPresetSelect: (preset: number) => void;
  onUnitChange: (unit: OutputUnit) => void;
  onFormatChange: (format: ExportFormat) => void;
  onDensityChange: (density: TextDensity) => void;
  onToggleClassic: (checked: boolean) => void;
  onCopyAll: () => Promise<void>;
  onRegenerate: () => void;
  onDownload: () => void;
}

const UNIT_OPTIONS: ReadonlyArray<{ value: OutputUnit; label: string }> = [
  { value: 'paragraphs', label: 'Paragraphs' },
  { value: 'sentences', label: 'Sentences' },
  { value: 'words', label: 'Words' },
  { value: 'lists', label: 'List items' },
];

const FORMAT_OPTIONS: ReadonlyArray<{ value: ExportFormat; label: string }> = [
  { value: 'plain', label: 'Plain' },
  { value: 'html', label: 'HTML' },
  { value: 'markdown', label: 'Markdown' },
];

const DENSITY_OPTIONS: ReadonlyArray<{ value: TextDensity; label: string }> = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
];

/**
 * Sidebar control panel for configuring quantity, unit, format, density, and actions.
 */
export function GeneratorControls({
  countInput,
  validCount,
  validationError,
  unit,
  format,
  density,
  startWithClassic,
  copiedAll,
  onCountInputChange,
  onStepCount,
  onPresetSelect,
  onUnitChange,
  onFormatChange,
  onDensityChange,
  onToggleClassic,
  onCopyAll,
  onRegenerate,
  onDownload,
}: GeneratorControlsProps) {
  const constraint = UNIT_CONSTRAINTS[unit];
  const densityDisabled = unit === 'words';

  return (
    <aside className="controls-card" aria-label="Generator configuration">
      <div className="control-group">
        <div className="control-label-row">
          <label htmlFor="count-input" className="control-label">
            Number of {constraint.label.toLowerCase()}
          </label>
          <span className="control-hint">
            {constraint.min}–{constraint.max}
          </span>
        </div>

        <div className={`count-input-wrap${validationError ? ' has-error' : ''}`}>
          <button
            type="button"
            className="stepper-btn"
            onClick={() => onStepCount(-1)}
            disabled={validCount <= constraint.min}
            aria-label={`Decrease ${constraint.singularLabel.toLowerCase()} count`}
          >
            <Minus size={15} aria-hidden="true" />
          </button>

          <input
            id="count-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            className="count-input"
            value={countInput}
            onChange={(event) => onCountInputChange(event.target.value)}
            aria-invalid={validationError !== null}
            aria-describedby={validationError ? 'count-input-error' : undefined}
          />

          <button
            type="button"
            className="stepper-btn"
            onClick={() => onStepCount(1)}
            disabled={validCount >= constraint.max}
            aria-label={`Increase ${constraint.singularLabel.toLowerCase()} count`}
          >
            <Plus size={15} aria-hidden="true" />
          </button>
        </div>

        {validationError ? (
          <p id="count-input-error" className="validation-error" role="alert">
            {validationError}
          </p>
        ) : null}

        <div className="preset-row" aria-label={`Quick ${constraint.label.toLowerCase()} presets`}>
          {constraint.presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`preset-chip${validationError === null && validCount === preset ? ' active' : ''}`}
              onClick={() => onPresetSelect(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <span id="unit-group-label" className="control-label">
          Unit
        </span>
        <div className="segmented-grid" role="radiogroup" aria-labelledby="unit-group-label">
          {UNIT_OPTIONS.map((option) => {
            const active = unit === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                className={`segment-btn${active ? ' active' : ''}`}
                onClick={() => onUnitChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="control-group">
        <span id="format-group-label" className="control-label">
          Output format
        </span>
        <div
          className="segmented-grid cols-3"
          role="radiogroup"
          aria-labelledby="format-group-label"
        >
          {FORMAT_OPTIONS.map((option) => {
            const active = format === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                className={`segment-btn${active ? ' active' : ''}`}
                onClick={() => onFormatChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="control-group">
        <div className="control-label-row">
          <span id="density-group-label" className="control-label">
            Sentence density
          </span>
          {densityDisabled ? <span className="control-hint">N/A for words</span> : null}
        </div>
        <div
          className="segmented-grid cols-3"
          role="radiogroup"
          aria-labelledby="density-group-label"
        >
          {DENSITY_OPTIONS.map((option) => {
            const active = density === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={densityDisabled}
                className={`segment-btn${active ? ' active' : ''}`}
                onClick={() => onDensityChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="toggle-row" htmlFor="classic-start-checkbox">
        <input
          id="classic-start-checkbox"
          type="checkbox"
          className="toggle-checkbox"
          checked={startWithClassic}
          onChange={(event) => onToggleClassic(event.target.checked)}
        />
        <span className="toggle-copy">
          <span className="toggle-title">Start with classic opening</span>
          <span className="toggle-desc">“Lorem ipsum dolor sit amet…”</span>
        </span>
      </label>

      <div className="actions-stack">
        <button
          type="button"
          className={`btn-primary${copiedAll ? ' copied' : ''}`}
          onClick={() => {
            void onCopyAll();
          }}
        >
          {copiedAll ? (
            <>
              <Check size={16} aria-hidden="true" />
              <span>Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy size={16} aria-hidden="true" />
              <span>Copy All</span>
            </>
          )}
        </button>

        <div className="secondary-actions">
          <button type="button" className="btn-secondary" onClick={onRegenerate}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>Regenerate</span>
          </button>
          <button type="button" className="btn-secondary" onClick={onDownload}>
            <Download size={14} aria-hidden="true" />
            <span>Download</span>
          </button>
        </div>

        <p className="shortcut-hint">
          Shortcuts: <kbd>⌘/Ctrl</kbd>+<kbd>Enter</kbd> regenerate · <kbd>⌘/Ctrl</kbd>+<kbd>⇧</kbd>+
          <kbd>C</kbd> copy
        </p>
      </div>
    </aside>
  );
}
