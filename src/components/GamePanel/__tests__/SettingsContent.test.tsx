// @vitest-environment happy-dom

import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsContent } from '../SettingsContent';

function renderSettingsContent(props: Partial<ComponentProps<typeof SettingsContent>> = {}) {
  return render(<SettingsContent subTab="keybinds" onSubTabChange={vi.fn()} {...props} />);
}

describe('SettingsContent', () => {
  afterEach(() => vi.restoreAllMocks());

  // The game panel body is translate="no" against page translation; Settings opts back in.
  it('keeps the keybindings page translatable inside the game panel', () => {
    const view = renderSettingsContent();

    expect(view.container.querySelector('.settings-content')).toHaveAttribute('translate', 'yes');
    expect(screen.getByRole('tablist', { name: 'Keybinding categories' })).toBeDefined();
  });

  // Guards against the fixed-layout tab-sprite blur.
  //
  // If the segmented sub-tab track paints its own `background`, its labels become an
  // LCD-eligible paint chunk with a provably-opaque backdrop. Adjacent to the scroll
  // property node created by the `.game-panel-scroll` box below it, that changes how Blink
  // squashes paint chunks into compositor layers; under the fixed layout's fractional
  // CSS zoom the shared panel layer keeps a non-ideal raster scale on exit, so leaving
  // the settings tab leaves every tab-strip sprite resampled until the next repaint.
  //
  // These assertions lock the SHAPE that avoids it. They cannot observe the raster
  // itself, so treat them as a tripwire against an innocent-looking "simplification",
  // not as proof the blur is absent.
  describe('segmented sub-tab track (tab-sprite blur guard)', () => {
    it('paints its fill on a text-free sibling rather than on the track itself', () => {
      renderSettingsContent();

      const fill = screen.getByTestId('settings-segment-track-fill');

      // The fill must carry no text of its own - a text-bearing opaque box is the exact
      // shape that reintroduces the blur.
      expect(fill.textContent).toBe('');
      expect(fill.style.background).not.toBe('');
      expect(fill.style.position).toBe('absolute');
    });

    it('leaves the track box itself without an opaque background', () => {
      renderSettingsContent();

      const track = screen.getByTestId('settings-segment-track-fill').parentElement;
      expect(track).not.toBeNull();

      // The track holds the labels, so it must NOT paint a background behind them.
      expect(track?.style.background).toBe('');
      expect(track?.style.backgroundColor).toBe('');
    });

    it('keeps the sub-tab buttons positioned so they paint above the fill', () => {
      renderSettingsContent();

      // Without a positioned button the text-free fill would paint over the labels.
      const button = screen.getByRole('button', { name: 'Keybindings' });
      expect(button.style.position).toBe('relative');
    });
  });

  it('selects a settings page by pointer only, keeping selection controlled', () => {
    const onSubTabChange = vi.fn();
    renderSettingsContent({ onSubTabChange });

    fireEvent.keyDown(screen.getByRole('button', { name: 'Keybindings' }), { key: 'ArrowRight' });
    expect(onSubTabChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Keybindings' }));
    expect(onSubTabChange).toHaveBeenCalledWith('keybinds');
    expect(screen.getByRole('button', { name: 'Keybindings' })).toHaveAttribute('aria-pressed', 'true');
  });
});
