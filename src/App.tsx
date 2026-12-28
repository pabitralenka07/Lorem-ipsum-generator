import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GeneratorControls } from './components/GeneratorControls';
import { Header } from './components/Header';
import { OutputViewer } from './components/OutputViewer';
import {
  UNIT_CONSTRAINTS,
  generateLoremIpsum,
  validateCountInput,
  type OutputUnit,
  type TextDensity,
} from './domain/loremGenerator';
import { useTheme } from './hooks/useTheme';
import { copyTextToClipboard } from './utils/clipboard';
import { downloadGeneratedText, type ExportFormat } from './utils/download';

const COPY_FEEDBACK_MS = 2000;

export function App() {
  const { theme, toggleTheme } = useTheme();

  const [unit, setUnit] = useState<OutputUnit>('paragraphs');
  const [countInput, setCountInput] = useState<string>(
    String(UNIT_CONSTRAINTS.paragraphs.defaultCount),
  );
  const [validCount, setValidCount] = useState<number>(UNIT_CONSTRAINTS.paragraphs.defaultCount);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [format, setFormat] = useState<ExportFormat>('plain');
  const [density, setDensity] = useState<TextDensity>('medium');
  const [startWithClassic, setStartWithClassic] = useState<boolean>(true);
  const [seed, setSeed] = useState<number>(1);

  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedBlockIndex, setCopiedBlockIndex] = useState<number | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const copyAllTimerRef = useRef<number | null>(null);
  const copyBlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyAllTimerRef.current !== null) {
        window.clearTimeout(copyAllTimerRef.current);
      }
      if (copyBlockTimerRef.current !== null) {
        window.clearTimeout(copyBlockTimerRef.current);
      }
    };
  }, []);

  const output = useMemo(
    () =>
      generateLoremIpsum({
        count: validCount,
        unit,
        format,
        density,
        startWithClassic,
        seed,
      }),
    [validCount, unit, format, density, startWithClassic, seed],
  );

  const handleCountInputChange = useCallback(
    (raw: string) => {
      setCountInput(raw);
      const result = validateCountInput(raw, unit);
      if (result.valid && result.value !== null) {
        setValidCount(result.value);
        setValidationError(null);
      } else {
        setValidationError(result.error);
      }
    },
    [unit],
  );

  const applyValidCount = useCallback(
    (nextCount: number) => {
      const { min, max } = UNIT_CONSTRAINTS[unit];
      const clamped = Math.min(Math.max(nextCount, min), max);
      setValidCount(clamped);
      setCountInput(String(clamped));
      setValidationError(null);
    },
    [unit],
  );

  const handleStepCount = useCallback(
    (delta: number) => {
      applyValidCount(validCount + delta);
    },
    [applyValidCount, validCount],
  );

  const handleUnitChange = useCallback(
    (nextUnit: OutputUnit) => {
      setUnit(nextUnit);
      const { min, max } = UNIT_CONSTRAINTS[nextUnit];
      const clamped = Math.min(Math.max(validCount, min), max);
      setValidCount(clamped);
      setCountInput(String(clamped));
      setValidationError(null);
    },
    [validCount],
  );

  const handleRegenerate = useCallback(() => {
    setSeed((prev) => prev + 1);
    setLiveAnnouncement('Generated fresh Lorem Ipsum copy.');
  }, []);

  const handleCopyAll = useCallback(async () => {
    const result = await copyTextToClipboard(output.formattedText);
    if (!result.ok) {
      setLiveAnnouncement(result.error);
      return;
    }

    setCopiedAll(true);
    setLiveAnnouncement(`Copied ${UNIT_CONSTRAINTS[unit].label.toLowerCase()} to clipboard.`);

    if (copyAllTimerRef.current !== null) {
      window.clearTimeout(copyAllTimerRef.current);
    }
    copyAllTimerRef.current = window.setTimeout(() => {
      setCopiedAll(false);
    }, COPY_FEEDBACK_MS);
  }, [output.formattedText, unit]);

  const handleCopyBlock = useCallback(async (text: string, index: number) => {
    const result = await copyTextToClipboard(text);
    if (!result.ok) {
      setLiveAnnouncement(result.error);
      return;
    }

    setCopiedBlockIndex(index);
    setLiveAnnouncement(`Copied block ${String(index + 1)} to clipboard.`);

    if (copyBlockTimerRef.current !== null) {
      window.clearTimeout(copyBlockTimerRef.current);
    }
    copyBlockTimerRef.current = window.setTimeout(() => {
      setCopiedBlockIndex(null);
    }, COPY_FEEDBACK_MS);
  }, []);

  const handleDownload = useCallback(() => {
    downloadGeneratedText(output.formattedText, format);
    setLiveAnnouncement(`Downloaded Lorem Ipsum as ${format} file.`);
  }, [output.formattedText, format]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const hasModifier = event.metaKey || event.ctrlKey;
      if (!hasModifier) {
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        handleRegenerate();
      } else if (event.shiftKey && event.key.toLowerCase() === 'c') {
        event.preventDefault();
        void handleCopyAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleRegenerate, handleCopyAll]);

  return (
    <div className="app-shell">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <ErrorBoundary>
        <main className="workspace">
          <GeneratorControls
            countInput={countInput}
            validCount={validCount}
            validationError={validationError}
            unit={unit}
            format={format}
            density={density}
            startWithClassic={startWithClassic}
            copiedAll={copiedAll}
            onCountInputChange={handleCountInputChange}
            onStepCount={handleStepCount}
            onPresetSelect={applyValidCount}
            onUnitChange={handleUnitChange}
            onFormatChange={setFormat}
            onDensityChange={setDensity}
            onToggleClassic={setStartWithClassic}
            onCopyAll={handleCopyAll}
            onRegenerate={handleRegenerate}
            onDownload={handleDownload}
          />

          <OutputViewer
            output={output}
            unit={unit}
            format={format}
            copiedAll={copiedAll}
            copiedBlockIndex={copiedBlockIndex}
            onCopyAll={handleCopyAll}
            onCopyBlock={handleCopyBlock}
          />
        </main>
      </ErrorBoundary>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <footer className="app-footer">
        Lorem Ipsum Studio · Powered by <code>lorem-ipsum</code> · Built for print, web, and UI
        prototyping
      </footer>
    </div>
  );
}

export default App;
