import { useContext } from 'react';
import { ContextMenuContext, type ContextMenuContextType } from './contextMenuTypes';

export function useContextMenu(): ContextMenuContextType {
  const ctx = useContext(ContextMenuContext);
  if (!ctx) {
    throw new Error('useContextMenu must be used within a ContextMenuProvider');
  }
  return ctx;
}

/**
 * The menu where one is provided, or null where a surface is mounted without the provider: a
 * component that only offers a menu when the app is there to show it (the chatbox renders on its
 * own in tests, and a host may mount it without chrome) takes this rather than requiring one.
 */
export function useOptionalContextMenu(): ContextMenuContextType | null {
  return useContext(ContextMenuContext) ?? null;
}
