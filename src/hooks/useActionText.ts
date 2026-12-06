import { useSyncExternalStore } from 'react';

/**
 * Which feed set the action line. The tooltip feed is the game's own UI hover (items, prayers,
 * spells, equipment), the scene feed is the world under the cursor. A tooltip is over the scene, so
 * it wins while it is up; each feed clears only its own text, so leaving a panel never blanks the
 * line for a cursor that is still over the world (the scene clears on the viewport's pointerleave).
 */
export type ActionTextSource = 'scene' | 'tooltip';

const texts = new Map<ActionTextSource, string>();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

/** The top-left action line, in RuneScape's own wording: "Walk here", "Drink Prayer potion(3)". */
export function setActionText(source: ActionTextSource, text: string | null): void {
  const next = text?.trim() ? text.trim() : null;
  if ((texts.get(source) ?? null) === next) return;
  if (next === null) texts.delete(source);
  else texts.set(source, next);
  emit();
}

export function getActionText(): string | null {
  return texts.get('tooltip') ?? texts.get('scene') ?? null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useActionText(): string | null {
  return useSyncExternalStore(subscribe, getActionText, () => null);
}
