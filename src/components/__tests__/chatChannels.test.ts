import { describe, expect, it } from 'vitest';
import { normalizeChatFiltersOff, withChatFilter } from '../chatChannels';

describe('normalizeChatFiltersOff', () => {
  it('keeps the channels this build knows, once each, in order', () => {
    expect(normalizeChatFiltersOff(['Public', 'Trade', 'Nope', 3, null, 'Public'])).toEqual(['Public', 'Trade']);
  });

  it('turns nothing off for a value that is not a list', () => {
    for (const value of [undefined, null, 'Public', 7, { Public: true }]) {
      expect(normalizeChatFiltersOff(value)).toEqual([]);
    }
  });
});

describe('withChatFilter', () => {
  it('adds a channel that goes off and drops one that comes back', () => {
    expect(withChatFilter([], 'Clan', true)).toEqual(['Clan']);
    expect(withChatFilter(['Clan'], 'Public', true)).toEqual(['Clan', 'Public']);
    expect(withChatFilter(['Clan', 'Public'], 'Clan', false)).toEqual(['Public']);
  });

  it('always returns a new list, so writing it is a change', () => {
    const off = ['Public'] as const;
    expect(withChatFilter(off, 'Public', true)).not.toBe(off);
    expect(withChatFilter(off, 'Public', false)).toEqual([]);
  });
});
