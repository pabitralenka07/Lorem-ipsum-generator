import { LoremIpsum } from 'lorem-ipsum';
import type { ExportFormat } from '../utils/download';

export type OutputUnit = 'paragraphs' | 'sentences' | 'words' | 'lists';
export type TextDensity = 'short' | 'medium' | 'long';

export interface GeneratorConfig {
  count: number;
  unit: OutputUnit;
  format: ExportFormat;
  density: TextDensity;
  startWithClassic: boolean;
  seed?: number;
}

export interface TextStatistics {
  paragraphs: number;
  sentences: number;
  words: number;
  characters: number;
  charactersWithoutSpaces: number;
  readingTimeMinutes: number;
}

export interface GeneratedOutput {
  /** Raw items (paragraphs, sentence blocks, word string, or list items) for UI rendering. */
  blocks: string[];
  /** Fully formatted output matching the requested ExportFormat (plain, html, or markdown). */
  formattedText: string;
  /** Plain-text representation used to compute consistent content statistics. */
  plainText: string;
  stats: TextStatistics;
}

export interface UnitConstraint {
  label: string;
  singularLabel: string;
  min: number;
  max: number;
  defaultCount: number;
  presets: readonly number[];
}

export const CLASSIC_OPENING_SENTENCE = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

const CLASSIC_WORDS = [
  'Lorem',
  'ipsum',
  'dolor',
  'sit',
  'amet',
  'consectetur',
  'adipiscing',
  'elit',
] as const;

export const UNIT_CONSTRAINTS: Record<OutputUnit, UnitConstraint> = {
  paragraphs: {
    label: 'Paragraphs',
    singularLabel: 'Paragraph',
    min: 1,
    max: 100,
    defaultCount: 3,
    presets: [1, 3, 5, 10],
  },
  sentences: {
    label: 'Sentences',
    singularLabel: 'Sentence',
    min: 1,
    max: 500,
    defaultCount: 5,
    presets: [3, 5, 10, 20],
  },
  words: {
    label: 'Words',
    singularLabel: 'Word',
    min: 1,
    max: 2000,
    defaultCount: 50,
    presets: [25, 50, 100, 250],
  },
  lists: {
    label: 'List items',
    singularLabel: 'List item',
    min: 1,
    max: 100,
    defaultCount: 5,
    presets: [3, 5, 8, 12],
  },
};

const DENSITY_BOUNDS: Record<
  TextDensity,
  {
    sentencesPerParagraph: { min: number; max: number };
    wordsPerSentence: { min: number; max: number };
  }
> = {
  short: {
    sentencesPerParagraph: { min: 2, max: 3 },
    wordsPerSentence: { min: 5, max: 9 },
  },
  medium: {
    sentencesPerParagraph: { min: 4, max: 6 },
    wordsPerSentence: { min: 8, max: 14 },
  },
  long: {
    sentencesPerParagraph: { min: 6, max: 9 },
    wordsPerSentence: { min: 12, max: 20 },
  },
};

export interface CountValidationResult {
  valid: boolean;
  value: number | null;
  error: string | null;
}

/**
 * Validates raw user input for the count field against the active unit bounds.
 */
export function validateCountInput(raw: string, unit: OutputUnit): CountValidationResult {
  const trimmed = raw.trim();
  const { min, max, label } = UNIT_CONSTRAINTS[unit];

  if (trimmed.length === 0) {
    return {
      valid: false,
      value: null,
      error: `Enter a number of ${label.toLowerCase()} between ${String(min)} and ${String(max)}.`,
    };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      value: null,
      error: `Please enter a whole number between ${String(min)} and ${String(max)}.`,
    };
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return {
      valid: false,
      value: null,
      error: `${label} count must be between ${String(min)} and ${String(max)}.`,
    };
  }

  return { valid: true, value: parsed, error: null };
}

/**
 * Mulberry32 deterministic PRNG for reproducible output when a seed is given.
 */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateParagraphSentences(
  lorem: LoremIpsum,
  sentenceCount: number,
  isFirstParagraph: boolean,
  startWithClassic: boolean,
): string {
  const sentences: string[] = [];
  for (let i = 0; i < sentenceCount; i += 1) {
    if (isFirstParagraph && i === 0 && startWithClassic) {
      sentences.push(CLASSIC_OPENING_SENTENCE);
    } else {
      sentences.push(lorem.generator.generateRandomSentence());
    }
  }
  return sentences.join(' ');
}

function generateBlocks(lorem: LoremIpsum, config: GeneratorConfig): string[] {
  const { count, unit, startWithClassic } = config;
  const { min: minSentences, max: maxSentences } =
    DENSITY_BOUNDS[config.density].sentencesPerParagraph;

  switch (unit) {
    case 'paragraphs': {
      const paragraphs: string[] = [];
      for (let p = 0; p < count; p += 1) {
        const sentenceCount = lorem.generator.generateRandomInteger(minSentences, maxSentences);
        paragraphs.push(
          generateParagraphSentences(lorem, sentenceCount, p === 0, startWithClassic),
        );
      }
      return paragraphs;
    }

    case 'sentences': {
      const sentences: string[] = [];
      for (let i = 0; i < count; i += 1) {
        if (i === 0 && startWithClassic) {
          sentences.push(CLASSIC_OPENING_SENTENCE);
        } else {
          sentences.push(lorem.generator.generateRandomSentence());
        }
      }
      return [sentences.join(' ')];
    }

    case 'words': {
      if (!startWithClassic) {
        return [lorem.generateWords(count)];
      }
      const classicSlice = CLASSIC_WORDS.slice(0, Math.min(count, CLASSIC_WORDS.length));
      const remaining = count - classicSlice.length;
      const randomTail = remaining > 0 ? lorem.generateWords(remaining).split(/\s+/) : [];
      return [[...classicSlice, ...randomTail].join(' ')];
    }

    case 'lists': {
      const items: string[] = [];
      for (let i = 0; i < count; i += 1) {
        if (i === 0 && startWithClassic) {
          items.push(CLASSIC_OPENING_SENTENCE);
        } else {
          items.push(lorem.generator.generateRandomSentence());
        }
      }
      return items;
    }
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatBlocks(blocks: string[], unit: OutputUnit, format: ExportFormat): string {
  if (unit === 'lists') {
    switch (format) {
      case 'plain':
        return blocks.map((item) => `• ${item}`).join('\n');
      case 'markdown':
        return blocks.map((item) => `- ${item}`).join('\n');
      case 'html': {
        const listItems = blocks.map((item) => `  <li>${escapeHtml(item)}</li>`).join('\n');
        return `<ul>\n${listItems}\n</ul>`;
      }
    }
  }

  switch (format) {
    case 'plain':
    case 'markdown':
      return blocks.join('\n\n');
    case 'html':
      return blocks.map((block) => `<p>${escapeHtml(block)}</p>`).join('\n');
  }
}

/**
 * Computes structural and readability metrics from plain-text blocks.
 */
export function computeTextStatistics(blocks: string[], unit: OutputUnit): TextStatistics {
  const plainText = formatBlocks(blocks, unit, 'plain');
  const rawBody = blocks.join(' ').trim();
  const words = rawBody.length === 0 ? 0 : rawBody.split(/\s+/).filter(Boolean).length;
  const characters = plainText.length;
  const charactersWithoutSpaces = plainText.replace(/\s/g, '').length;
  const sentenceMatches = rawBody.match(/[^.!?]+[.!?]+/g);
  const sentences = sentenceMatches
    ? sentenceMatches.length
    : unit === 'words'
      ? 0
      : rawBody.length > 0
        ? 1
        : 0;
  const paragraphs = unit === 'lists' ? 1 : blocks.length;
  // Average adult reading speed ~200 words per minute.
  const readingTimeMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));

  return {
    paragraphs,
    sentences,
    words,
    characters,
    charactersWithoutSpaces,
    readingTimeMinutes,
  };
}

/**
 * Generates Lorem Ipsum copy according to the provided configuration.
 */
export function generateLoremIpsum(config: GeneratorConfig): GeneratedOutput {
  const { min, max } = UNIT_CONSTRAINTS[config.unit];
  const safeCount = Math.min(Math.max(Math.trunc(config.count), min), max);
  const densityConfig = DENSITY_BOUNDS[config.density];

  const lorem = new LoremIpsum({
    sentencesPerParagraph: densityConfig.sentencesPerParagraph,
    wordsPerSentence: densityConfig.wordsPerSentence,
    ...(config.seed !== undefined ? { random: createSeededRandom(config.seed) } : {}),
  });

  const normalizedConfig: GeneratorConfig = {
    ...config,
    count: safeCount,
  };

  const blocks = generateBlocks(lorem, normalizedConfig);
  const plainText = formatBlocks(blocks, normalizedConfig.unit, 'plain');
  const formattedText = formatBlocks(blocks, normalizedConfig.unit, normalizedConfig.format);
  const stats = computeTextStatistics(blocks, normalizedConfig.unit);

  return {
    blocks,
    formattedText,
    plainText,
    stats,
  };
}
