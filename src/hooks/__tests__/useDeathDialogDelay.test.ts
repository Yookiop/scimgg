// @vitest-environment happy-dom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEATH_DIALOG_DELAY_MS, useDeathDialogDelay } from '../useDeathDialogDelay';

describe('useDeathDialogDelay', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('holds the popup for the full delay after a failure', () => {
    const { result, rerender } = renderHook(useDeathDialogDelay, { initialProps: false });
    expect(result.current).toBe(false);

    rerender(true);
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(DEATH_DIALOG_DELAY_MS - 1));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });

  it('clears on a new run and starts a fresh delay on the next death', () => {
    const { result, rerender } = renderHook(useDeathDialogDelay, { initialProps: true });
    act(() => vi.advanceTimersByTime(DEATH_DIALOG_DELAY_MS));
    expect(result.current).toBe(true);

    rerender(false);
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(DEATH_DIALOG_DELAY_MS));
    expect(result.current).toBe(false);

    rerender(true);
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(DEATH_DIALOG_DELAY_MS));
    expect(result.current).toBe(true);
  });

  it('cancels a pending delay when the run resets first', () => {
    const { result, rerender } = renderHook(useDeathDialogDelay, { initialProps: true });
    act(() => vi.advanceTimersByTime(1000));
    rerender(false);
    act(() => vi.advanceTimersByTime(DEATH_DIALOG_DELAY_MS));
    expect(result.current).toBe(false);
  });
});
