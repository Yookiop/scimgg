// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { Profiler } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DisplayTimelineSnapshot } from '../../core/displayTimeline';
import { SimulationEngine } from '../../core/SimulationEngine';
import { encounterRegistry } from '../../encounters/registry';
import { XpDropOverlay } from '../XpDropOverlay';

const timeline = vi.hoisted(() => ({
  snapshot: null as DisplayTimelineSnapshot | null,
  listeners: new Set<() => void>(),
  getSnapshot: (): DisplayTimelineSnapshot | null => timeline.snapshot,
  subscribe: (listener: () => void) => {
    timeline.listeners.add(listener);
    return () => {
      timeline.listeners.delete(listener);
    };
  },
}));
vi.mock('../../contexts/DisplayTimelineContext', () => ({ useDisplayTimeline: () => timeline }));
vi.mock('../pixelSpriteStore', () => {
  const image = { naturalWidth: 16, naturalHeight: 20 };
  return {
    subscribe: () => () => {},
    getSprite: () => image,
    getResampled: () => image,
    loadSprite: () => Promise.resolve(image),
  };
});

afterEach(() => {
  cleanup();
  timeline.snapshot = null;
  timeline.listeners.clear();
  vi.unstubAllGlobals();
});

describe('XP drop sprite lifecycle', () => {
  it('keeps native sprite boxes and resizes canvas backing stores without recreating moving drops', () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const state = new SimulationEngine({ encounter: encounterRegistry.create('yama_p3') }).getState();
    timeline.snapshot = {
      tick: 0,
      frameIndex: 0,
      state,
      history: [
        {
          state,
          events: [
            { type: 'xp_drop', tick: 0, eventId: 1, skills: [{ skill: 'attack', amount: 100 }], predictedHit: 25 },
          ],
        },
      ],
    };
    const props = { enabled: true, showPredictedHit: true, showIcons: true, grouped: true, speed: 44 };
    const onRender = vi.fn();
    const { container, rerender, unmount } = render(<XpDropOverlay {...props} overlayScale={1} />, {
      wrapper: ({ children }) => (
        <Profiler id="xp" onRender={onRender}>
          {children}
        </Profiler>
      ),
    });
    const drop = container.querySelector<HTMLElement>('.xp-drop');
    const canvas = container.querySelector<HTMLCanvasElement>('.xp-drop__icon');
    expect(drop?.querySelector('.xp-drop__damage')?.textContent).toBe('25');
    expect(drop?.querySelector('.xp-drop__text')?.textContent).toBe('100');
    expect(container.querySelector('img')).toBeNull();
    expect(canvas?.style.width).toBe('16px');
    expect(canvas?.style.height).toBe('20px');
    expect(canvas?.width).toBe(16);

    rerender(<XpDropOverlay {...props} overlayScale={1.5} />);
    expect(container.querySelector('.xp-drop')).toBe(drop);
    expect(container.querySelector('.xp-drop__icon')).toBe(canvas);
    expect(canvas?.width).toBe(24);
    expect(canvas?.height).toBe(30);

    // Fit shrinks the replay workspace, not the overlay's logical panel geometry.
    rerender(<XpDropOverlay {...props} overlayScale={2} overlayOuterScale={0.5} />);
    const panel = container.querySelector<HTMLElement>('[data-tutorial="xp-drops-panel"]');
    expect(panel?.style.width).toBe('340px');
    expect(panel?.style.height).toBe('260px');
    expect(canvas?.style.width).toBe('16px');
    expect(canvas?.width).toBe(16);
    expect(canvas?.height).toBe(20);
    rerender(<XpDropOverlay {...props} overlayScale={2} overlayOuterScale={0.75} />);
    expect(container.querySelector('.xp-drop__icon')).toBe(canvas);
    expect(container.querySelector('.xp-drop')).toBe(drop);
    expect(panel?.style.width).toBe('340px');
    expect(canvas?.width).toBe(24);
    expect(canvas?.height).toBe(30);
    act(() => {
      onRender.mockClear();
      timeline.snapshot = { ...timeline.snapshot!, tick: 1 };
      for (const listener of timeline.listeners) listener();
    });
    expect(drop?.style.transform).toContain('-26.40px');
    expect(onRender).not.toHaveBeenCalled();
    expect(container.querySelector('.xp-drop__icon')).toBe(canvas);
    act(() => {
      timeline.snapshot = { ...timeline.snapshot!, tick: 4 };
      for (const listener of timeline.listeners) listener();
    });
    expect(container.querySelector('.xp-drop')).toBeNull();
    unmount();
    expect(timeline.listeners.size).toBe(0);
  });

  it('moves the drops by the configured offset, relative to the panel', () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const state = new SimulationEngine({ encounter: encounterRegistry.create('yama_p3') }).getState();
    timeline.snapshot = {
      tick: 0,
      frameIndex: 0,
      state,
      history: [{ state, events: [] }],
    };
    const props = { enabled: true, showPredictedHit: true, showIcons: false, grouped: true, speed: 44 };
    const { container, rerender } = render(<XpDropOverlay {...props} overlayScale={1} />);
    const overlay = container.querySelector<HTMLElement>('.xp-drop-overlay');
    // The drops' shared right edge is the panel's bottom centre plus the offset.
    expect(overlay?.style.left).toBe('calc(50% + 0px)');
    expect(overlay?.style.top).toBe('106px');

    rerender(<XpDropOverlay {...props} overlayScale={1} offsetX={-64} offsetY={-28} />);
    expect(overlay?.style.left).toBe('calc(50% - 64px)');
    expect(overlay?.style.top).toBe('78px');
  });

  it('anchors the drops beside the orbs, ignoring the offsets and the saved position', () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const state = new SimulationEngine({ encounter: encounterRegistry.create('yama_p3') }).getState();
    timeline.snapshot = {
      tick: 0,
      frameIndex: 0,
      state,
      history: [{ state, events: [] }],
    };
    const props = { enabled: true, showPredictedHit: true, showIcons: false, grouped: true, speed: 44 };
    const { container } = render(
      <XpDropOverlay
        {...props}
        overlayScale={1}
        anchorToOrbs
        orbSlot={{ x: 500, startY: 300, fadeY: 200 }}
        offsetX={-40}
        offsetY={12}
        position={{ x: 1, y: 2, anchorX: 'left', anchorY: 'top' }}
        viewportWidth={1280}
        viewportHeight={800}
      />,
    );
    const overlay = container.querySelector<HTMLElement>('.xp-drop-overlay');
    // The slot owns the position; the nudges and the saved panel position are ignored. The panel
    // top is the fade line, so the block starts 100px below it, at the white strip's bottom.
    expect(overlay?.style.left).toBe('calc(50% + 0px)');
    expect(overlay?.style.top).toBe('100px');
    expect(container.querySelector('.xp-drop-clip--anchored')).not.toBeNull();

    const panel = container.querySelector<HTMLElement>('[data-tutorial="xp-drops-panel"]');
    const placed = /translate3d\(([-\d.e]+)px, ([-\d.e]+)px/.exec(panel?.style.transform ?? '');
    // The drop column's right edge is the orb column at x=500, a 170x130 panel sits at left
    // 500 - 85, and its top is the fade line at y=200.
    expect(placed && { x: Number(placed[1]), y: Number(placed[2]) }).toEqual({ x: 415, y: 200 });
    expect(panel?.getAttribute('data-locked')).toBe('true');
  });
});
