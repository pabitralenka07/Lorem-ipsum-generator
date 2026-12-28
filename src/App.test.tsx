import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('Lorem Ipsum Studio App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('renders 3 paragraphs by default with classic opening copy', () => {
    render(<App />);

    const countInput = screen.getByLabelText(/number of paragraphs/i);
    expect(countInput).toHaveValue('3');

    const proseContainer = screen.getByTestId('generated-prose');
    const paragraphs = within(proseContainer).getAllByText(/./, { selector: 'p' });
    expect(paragraphs).toHaveLength(3);
    expect(paragraphs[0]?.textContent).toMatch(
      /^Lorem ipsum dolor sit amet, consectetur adipiscing elit\./,
    );
  });

  it('allows typing a custom number of paragraphs and updates output immediately', async () => {
    const user = userEvent.setup();
    render(<App />);

    const countInput = screen.getByLabelText(/number of paragraphs/i);
    await user.clear(countInput);
    await user.type(countInput, '5');

    const proseContainer = screen.getByTestId('generated-prose');
    const paragraphs = within(proseContainer).getAllByText(/./, { selector: 'p' });
    expect(paragraphs).toHaveLength(5);
    expect(screen.getByText('5 paragraphs')).toBeInTheDocument();
  });

  it('copies the generated paragraphs to clipboard when clicking Copy All', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText');
    render(<App />);

    const proseContainer = screen.getByTestId('generated-prose');
    const expectedText = within(proseContainer)
      .getAllByText(/./, { selector: 'p' })
      .map((p) => p.textContent)
      .join('\n\n');

    await user.click(screen.getByRole('button', { name: /copy all/i }));

    expect(writeTextSpy).toHaveBeenCalledTimes(1);
    expect(writeTextSpy).toHaveBeenCalledWith(expectedText);
    expect(screen.getByRole('button', { name: /copied to clipboard/i })).toBeInTheDocument();
  });

  it('supports copying an individual paragraph', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText');
    render(<App />);

    const proseContainer = screen.getByTestId('generated-prose');
    const secondParagraph = within(proseContainer).getAllByText(/./, { selector: 'p' })[1];

    await user.click(screen.getByRole('button', { name: /copy paragraph 2/i }));

    expect(writeTextSpy).toHaveBeenCalledTimes(1);
    expect(writeTextSpy).toHaveBeenCalledWith(secondParagraph?.textContent ?? '');
  });

  it('shows accessible validation errors for invalid input while preserving valid output', async () => {
    const user = userEvent.setup();
    render(<App />);

    const countInput = screen.getByLabelText(/number of paragraphs/i);
    await user.clear(countInput);
    await user.type(countInput, '0');

    expect(screen.getByRole('alert')).toHaveTextContent(/must be between 1 and 100/i);
    expect(countInput).toHaveAttribute('aria-invalid', 'true');

    // Last valid output (3 paragraphs) remains visible.
    const proseContainer = screen.getByTestId('generated-prose');
    expect(within(proseContainer).getAllByText(/./, { selector: 'p' })).toHaveLength(3);
  });

  it('switches output formats between Plain, HTML, and Markdown without losing content', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'HTML' }));
    const htmlCode = screen.getByTestId('formatted-code-output');
    expect(htmlCode.textContent).toMatch(/^<p>Lorem ipsum dolor sit amet/);

    await user.click(screen.getByRole('radio', { name: 'List items' }));
    expect(htmlCode.textContent).toMatch(/^<ul>\n {2}<li>/);

    await user.click(screen.getByRole('radio', { name: 'Markdown' }));
    expect(htmlCode.textContent).toMatch(/^- Lorem ipsum dolor sit amet/);
  });

  it('toggles theme between light and dark modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    const themeButton = screen.getByRole('button', { name: /switch to dark theme/i });
    await user.click(themeButton);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toBeInTheDocument();
  });
});
