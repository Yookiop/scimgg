/**
 * The chat's stone tabs, one per channel, in the row's slot order after `All`. Each carries a filter
 * state under its label, as the client's tabs do — "On", or "Off" once the player has turned that
 * channel off from the tab's right-click menu. `All` is not one of them: it selects the whole chat.
 */

export const CHAT_FILTER_CHANNELS = ['Game', 'Public', 'Private', 'Channel', 'Clan', 'Trade'] as const;

export type ChatFilterChannel = (typeof CHAT_FILTER_CHANNELS)[number];

const CHAT_FILTER_CHANNEL_SET: ReadonlySet<string> = new Set(CHAT_FILTER_CHANNELS);

export function isChatFilterChannel(value: unknown): value is ChatFilterChannel {
  return typeof value === 'string' && CHAT_FILTER_CHANNEL_SET.has(value);
}

/**
 * A stored list of the channels that are off, trimmed to the channels this build knows and to one
 * of each: a label from a newer build turns nothing off rather than throwing the rest away. A value
 * that is not a list at all falls back to `fallback`, the channels the app ships with off.
 *
 * Exported for tests; called only from `load()` in production.
 */
export function normalizeChatFiltersOff(
  value: unknown,
  fallback: readonly ChatFilterChannel[] = [],
): ChatFilterChannel[] {
  if (!Array.isArray(value)) return [...fallback];
  const off: ChatFilterChannel[] = [];
  for (const entry of value) {
    if (isChatFilterChannel(entry) && !off.includes(entry)) off.push(entry);
  }
  return off;
}

/** The list with one channel on or off. Always a new array, so writing it is a change. */
export function withChatFilter(
  off: readonly ChatFilterChannel[],
  channel: ChatFilterChannel,
  isOff: boolean,
): ChatFilterChannel[] {
  const rest = off.filter((entry) => entry !== channel);
  return isOff ? [...rest, channel] : rest;
}
