import { describe, expect, it } from 'vitest';
import { normalizeHiddenChrome, withChromeHidden } from '../chromeVisibility';

describe('normalizeHiddenChrome', () => {
  it('keeps only the ids this build knows, once each, in order', () => {
    expect(normalizeHiddenChrome(['replay', 'session', 'practice', 'nope', 7, null])).toEqual([
      'replay',
      'session',
      'practice',
    ]);
    expect(normalizeHiddenChrome(['actions', 'actions'])).toEqual(['actions']);
  });

  it('hides nothing for a value that is not a list', () => {
    for (const value of [undefined, null, 'replay', 3, { replay: true }]) {
      expect(normalizeHiddenChrome(value)).toEqual([]);
    }
  });
});

describe('withChromeHidden', () => {
  it('adds an id that was not hidden', () => {
    expect(withChromeHidden([], 'tool', true)).toEqual(['tool']);
    expect(withChromeHidden(['replay'], 'tool', true)).toEqual(['replay', 'tool']);
  });

  it('drops an id that comes back, and is a new list either way', () => {
    const hidden = ['replay', 'tool'] as const;
    expect(withChromeHidden(hidden, 'tool', false)).toEqual(['replay']);
    expect(withChromeHidden(hidden, 'tool', true)).not.toBe(hidden);
    expect(withChromeHidden(hidden, 'practice', false)).toEqual(['replay', 'tool']);
  });
});
