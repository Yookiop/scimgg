// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { setActionText } from '../../hooks/useActionText';
import { ActionTextOverlay } from '../ActionTextOverlay';

describe('ActionTextOverlay', () => {
  afterEach(() => {
    cleanup();
    act(() => {
      setActionText('scene', null);
      setActionText('tooltip', null);
    });
  });

  it('draws nothing without a hover, and the hover line in one plain span', () => {
    render(<ActionTextOverlay />);
    expect(document.querySelector('.action-text')).toBeNull();

    act(() => setActionText('scene', 'Walk here'));
    const line = document.querySelector('.action-text');
    expect(line).toHaveTextContent('Walk here');
    expect(line?.querySelector('span')).not.toHaveAttribute('style');
  });

  it('paints each run of a monster hover in its own colour', () => {
    render(<ActionTextOverlay />);
    act(() =>
      setActionText('tooltip', [
        { text: 'Attack ', color: '#ffffff' },
        { text: 'TzKal-Zuk', color: '#ffff00' },
        { text: '  (level-1400)', color: '#ff0000' },
      ]),
    );

    const spans = document.querySelectorAll('.action-text span');
    expect(Array.from(spans, (span) => span.textContent)).toEqual(['Attack ', 'TzKal-Zuk', '  (level-1400)']);
    expect(Array.from(spans, (span) => (span as HTMLElement).style.color)).toEqual(['#ffffff', '#ffff00', '#ff0000']);
  });
});
