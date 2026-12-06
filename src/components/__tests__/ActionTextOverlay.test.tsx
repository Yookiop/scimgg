// @vitest-environment happy-dom
import { act, cleanup, render, screen } from '@testing-library/react';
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
    expect(screen.getByText('Walk here')).toHaveClass('action-text');
  });
});
