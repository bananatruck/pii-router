// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Finding } from '@/core';
import { renderMarkedInputText } from './components/MarkedText';

afterEach(() => cleanup());

const text = 'Write to Dana today.';
const findings: Finding[] = [
  { segment: 'text', type: 'PERSON', value: 'Dana', start: 9, end: 13, source: 'device-model', placeholder: '[PERSON_1]' },
];

function Harness() {
  const [active, setActive] = useState<string | null>(null);
  return <div>{renderMarkedInputText(text, findings, active, setActive)}</div>;
}

it('lets the pointer move onto a visible tooltip without it vanishing (WCAG 1.4.13 hoverable)', () => {
  render(<Harness />);
  const tooltip = screen.getByRole('tooltip');
  // Hidden tooltips must not catch the pointer over the line above; shown ones must.
  expect(tooltip.classList.contains('pointer-events-none')).toBe(true);
  expect(tooltip.className).toContain('group-hover:pointer-events-auto');
  expect(tooltip.className).toContain('group-focus-visible:pointer-events-auto');
  // An invisible bridge covers the gap between the tooltip and the mark.
  expect(tooltip.className).toMatch(/after:top-full/);
  fireEvent.mouseEnter(screen.getByText('Dana').closest('mark')!);
  expect(screen.getByRole('tooltip').classList.contains('pointer-events-auto')).toBe(true);
});

it('dismisses the tooltip with Escape while hovered, until the next activation (WCAG 1.4.13 dismissible)', () => {
  render(<Harness />);
  const mark = screen.getByText('Dana').closest('mark')!;
  fireEvent.mouseEnter(mark);
  expect(screen.getByRole('tooltip').className).not.toContain('invisible');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.getByRole('tooltip').className).toContain('invisible');
  expect(mark.className).not.toContain('ring-2');
  fireEvent.mouseLeave(mark);
  fireEvent.mouseEnter(mark);
  expect(screen.getByRole('tooltip').className).not.toContain('invisible');
});

it('dismisses the tooltip with Escape while focused, and keeps focus on the mark', () => {
  render(<Harness />);
  const mark = screen.getByText('Dana').closest('mark')!;
  act(() => mark.focus());
  expect(document.activeElement).toBe(mark);
  fireEvent.keyDown(mark, { key: 'Escape' });
  expect(screen.getByRole('tooltip').className).toContain('invisible');
  expect(document.activeElement).toBe(mark);
});
