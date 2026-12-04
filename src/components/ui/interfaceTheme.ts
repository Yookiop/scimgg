import { useEffect } from 'react';

/** The interface palettes: the shipped warm stone, and a black-and-white one. */
export type InterfaceTheme = 'classic' | 'mono';

export const INTERFACE_THEME_ATTRIBUTE = 'data-interface-theme';

export const INTERFACE_THEME_LABELS: Record<InterfaceTheme, string> = {
  classic: 'Classic',
  mono: 'Black & white',
};

/**
 * Publishes the chosen palette on the document root, the one place every surface inherits from
 * (the drawers and modals portal outside the app's own container). `index.css` owns what `mono`
 * overrides; `classic` is the absence of the attribute, so the shipped palette never depends on a
 * matching rule.
 */
export function useInterfaceThemeRoot(theme: InterfaceTheme): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (theme === 'classic') root.removeAttribute(INTERFACE_THEME_ATTRIBUTE);
    else root.setAttribute(INTERFACE_THEME_ATTRIBUTE, theme);
    return () => root.removeAttribute(INTERFACE_THEME_ATTRIBUTE);
  }, [theme]);
}
