/**
 * What the player may put away in the top chrome (TopChrome): the launcher row's buttons and the
 * session bar, which come back while Alt is held. The Menu launcher is never on the list — it is
 * the way back to everything else (and to Settings), so the row can never be left empty.
 *
 * The ids are stored (`hiddenChrome` in the settings), so they are stable names rather than the
 * launchers' glyphs: the encounter's own launcher is "tool" whatever icon the encounter picked.
 */

export const CHROME_TOGGLE_IDS = ['session', 'practice', 'actions', 'modifiers', 'tool', 'replay'] as const;

export type ChromeToggleId = (typeof CHROME_TOGGLE_IDS)[number];

const CHROME_TOGGLE_ID_SET: ReadonlySet<string> = new Set(CHROME_TOGGLE_IDS);

export function isChromeToggleId(value: unknown): value is ChromeToggleId {
  return typeof value === 'string' && CHROME_TOGGLE_ID_SET.has(value);
}

/**
 * A stored list, trimmed to the ids this build knows and to one of each: an id from a newer build
 * (or a hand-edited blob) hides nothing rather than throwing the whole settings object away. A
 * value that is not a list at all falls back to `fallback`, the layout the app ships with.
 *
 * Exported for tests; called only from `load()` in production.
 */
export function normalizeHiddenChrome(value: unknown, fallback: readonly ChromeToggleId[] = []): ChromeToggleId[] {
  if (!Array.isArray(value)) return [...fallback];
  const hidden: ChromeToggleId[] = [];
  for (const entry of value) if (isChromeToggleId(entry) && !hidden.includes(entry)) hidden.push(entry);
  return hidden;
}

/** The list with `id` hidden or shown. Always a new array, so writing it is a change. */
export function withChromeHidden(
  hidden: readonly ChromeToggleId[],
  id: ChromeToggleId,
  isHidden: boolean,
): ChromeToggleId[] {
  const rest = hidden.filter((entry) => entry !== id);
  return isHidden ? [...rest, id] : rest;
}
