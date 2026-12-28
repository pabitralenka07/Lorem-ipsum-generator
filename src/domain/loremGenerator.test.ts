import { describe, expect, it } from 'vitest';
import {
  CLASSIC_OPENING_SENTENCE,
  computeTextStatistics,
  generateLoremIpsum,
  validateCountInput,
} from './loremGenerator';

describe('validateCountInput', () => {
  it('accepts valid whole numbers within unit bounds', () => {
    expect(validateCountInput('1', 'paragraphs')).toEqual({
      valid: true,
      value: 1,
      error: null,
    });
    expect(validateCountInput(' 100 ', 'paragraphs')).toEqual({
      valid: true,
      value: 100,
      error: null,
    });
    expect(validateCountInput('2000', 'words')).toEqual({
      valid: true,
      value: 2000,
      error: null,
    });
  });

  it('rejects empty, non-numeric, zero, and out-of-bounds values', () => {
    expect(validateCountInput('', 'paragraphs').valid).toBe(false);
    expect(validateCountInput('abc', 'paragraphs').valid).toBe(false);
    expect(validateCountInput('3.5', 'paragraphs').valid).toBe(false);
    expect(validateCountInput('0', 'paragraphs').valid).toBe(false);
    expect(validateCountInput('101', 'paragraphs').valid).toBe(false);
  });
});

describe('generateLoremIpsum', () => {
  it('generates the exact requested number of paragraphs', () => {
    const result = generateLoremIpsum({
      count: 6,
      unit: 'paragraphs',
      format: 'plain',
      density: 'medium',
      startWithClassic: true,
      seed: 42,
    });

    expect(result.blocks).toHaveLength(6);
    expect(result.stats.paragraphs).toBe(6);
    expect(result.blocks[0]?.startsWith(CLASSIC_OPENING_SENTENCE)).toBe(true);
    expect(result.formattedText.split('\n\n')).toHaveLength(6);
  });

  it('produces deterministic output for identical seeds and varies across seeds', () => {
    const base = {
      count: 3,
      unit: 'paragraphs' as const,
      format: 'plain' as const,
      density: 'medium' as const,
      startWithClassic: false,
    };

    const first = generateLoremIpsum({ ...base, seed: 10 });
    const duplicate = generateLoremIpsum({ ...base, seed: 10 });
    const different = generateLoremIpsum({ ...base, seed: 11 });

    expect(first.formattedText).toBe(duplicate.formattedText);
    expect(first.formattedText).not.toBe(different.formattedText);
  });

  it('formats paragraphs and lists cleanly in HTML and Markdown', () => {
    const htmlParagraphs = generateLoremIpsum({
      count: 2,
      unit: 'paragraphs',
      format: 'html',
      density: 'short',
      startWithClassic: true,
      seed: 7,
    });

    expect(htmlParagraphs.formattedText).toMatch(/^<p>.*<\/p>\n<p>.*<\/p>$/s);

    const htmlList = generateLoremIpsum({
      count: 3,
      unit: 'lists',
      format: 'html',
      density: 'short',
      startWithClassic: true,
      seed: 7,
    });

    expect(htmlList.formattedText.startsWith('<ul>\n  <li>')).toBe(true);
    expect(htmlList.formattedText.endsWith('</li>\n</ul>')).toBe(true);
    expect(htmlList.blocks).toHaveLength(3);

    const markdownList = generateLoremIpsum({
      count: 3,
      unit: 'lists',
      format: 'markdown',
      density: 'short',
      startWithClassic: true,
      seed: 7,
    });

    expect(markdownList.formattedText.split('\n').every((line) => line.startsWith('- '))).toBe(
      true,
    );
  });

  it('generates exact word counts with and without classic opening', () => {
    const shortClassic = generateLoremIpsum({
      count: 4,
      unit: 'words',
      format: 'plain',
      density: 'medium',
      startWithClassic: true,
      seed: 5,
    });
    expect(shortClassic.plainText).toBe('Lorem ipsum dolor sit');
    expect(shortClassic.stats.words).toBe(4);

    const longClassic = generateLoremIpsum({
      count: 15,
      unit: 'words',
      format: 'plain',
      density: 'medium',
      startWithClassic: true,
      seed: 5,
    });
    expect(
      longClassic.plainText.startsWith('Lorem ipsum dolor sit amet consectetur adipiscing elit'),
    ).toBe(true);
    expect(longClassic.stats.words).toBe(15);

    const noClassic = generateLoremIpsum({
      count: 12,
      unit: 'words',
      format: 'plain',
      density: 'medium',
      startWithClassic: false,
      seed: 5,
    });
    expect(noClassic.stats.words).toBe(12);
    expect(noClassic.stats.sentences).toBe(0);
  });

  it('generates exact sentence counts', () => {
    const sentences = generateLoremIpsum({
      count: 4,
      unit: 'sentences',
      format: 'plain',
      density: 'short',
      startWithClassic: true,
      seed: 9,
    });

    expect(sentences.blocks).toHaveLength(1);
    expect(sentences.blocks[0]?.startsWith(CLASSIC_OPENING_SENTENCE)).toBe(true);
    expect(sentences.stats.sentences).toBe(4);
  });
});

describe('computeTextStatistics', () => {
  it('computes accurate word, character, and reading-time metrics', () => {
    const stats = computeTextStatistics(
      ['Hello world. Second sentence!', 'Third paragraph here.'],
      'paragraphs',
    );

    expect(stats.paragraphs).toBe(2);
    expect(stats.sentences).toBe(3);
    expect(stats.words).toBe(7);
    expect(stats.readingTimeMinutes).toBe(1);
  });
});
