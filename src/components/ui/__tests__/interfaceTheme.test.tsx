// @vitest-environment happy-dom

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { INTERFACE_THEME_ATTRIBUTE, type InterfaceTheme, useInterfaceThemeRoot } from '../interfaceTheme';

const attribute = () => document.documentElement.getAttribute(INTERFACE_THEME_ATTRIBUTE);

describe('useInterfaceThemeRoot', () => {
  it('publishes the monochrome palette on the root and takes it off again', () => {
    const { rerender, unmount } = renderHook<void, { theme: InterfaceTheme }>(
      ({ theme }) => useInterfaceThemeRoot(theme),
      { initialProps: { theme: 'mono' } },
    );
    expect(attribute()).toBe('mono');

    // Classic is the absence of the attribute, so the shipped palette never depends on a rule.
    rerender({ theme: 'classic' as const });
    expect(attribute()).toBeNull();

    rerender({ theme: 'mono' as const });
    expect(attribute()).toBe('mono');
    unmount();
    expect(attribute()).toBeNull();
  });
});
