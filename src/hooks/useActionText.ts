import { useSyncExternalStore } from 'react';

/** One coloured run of the top-left action line; a span without a colour takes the line's white. */
export interface ActionTextSpan {
  text: string;
  color?: string;
}

export type ActionTextLine = readonly ActionTextSpan[];

/**
 * Which feed set the action line. The tooltip feed is the game's own UI hover (items, prayers,
 * spells, equipment), the scene feed is the world under the cursor. A tooltip is over the scene, so
 * it wins while it is up; each feed clears only its own text, so leaving a panel never blanks the
 * line for a cursor that is still over the world (the scene clears on the viewport's pointerleave).
 */
export type ActionTextSource = 'scene' | 'tooltip';

const lines = new Map<ActionTextSource, ActionTextLine>();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function normalize(content: string | ActionTextLine | null): ActionTextLine | null {
  if (content === null) return null;
  if (typeof content === 'string') {
    const text = content.trim();
    return text ? [{ text }] : null;
  }
  const spans = content.filter((span) => span.text !== '');
  return spans.length > 0 ? spans : null;
}

/** Structural, so a hover that re-describes the same action does not re-render the line. */
function sameLine(left: ActionTextLine | null, right: ActionTextLine | null): boolean {
  if (left === right) return true;
  if (!left || !right || left.length !== right.length) return false;
  return left.every((span, index) => span.text === right[index]?.text && span.color === right[index]?.color);
}

/**
 * The top-left action line, in RuneScape's own wording: "Walk here", "Drink Prayer potion(3)". The
 * tooltip feed passes the hover's spans, so a monster's level keeps the colour the game gives it.
 */
export function setActionText(source: ActionTextSource, content: string | ActionTextLine | null): void {
  const next = normalize(content);
  if (sameLine(lines.get(source) ?? null, next)) return;
  if (next === null) lines.delete(source);
  else lines.set(source, next);
  emit();
}

export function getActionText(): ActionTextLine | null {
  return lines.get('tooltip') ?? lines.get('scene') ?? null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useActionText(): ActionTextLine | null {
  return useSyncExternalStore(subscribe, getActionText, (): ActionTextLine | null => null);
}
