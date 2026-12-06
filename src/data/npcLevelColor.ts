/**
 * The client's combat-level colours, shared by every surface that prints a monster's level (the
 * viewport action line and the right-click menu): green below the player's own level, yellow at it,
 * red above.
 */
export const NPC_LEVEL_COLORS = {
  lower: '#00ff00',
  equal: '#ffff00',
  higher: '#ff0000',
} as const;

/** Yellow when the player's level is unknown, so an uncoloured call still reads as neutral. */
export function npcLevelColor(npcLevel: number, playerCombatLevel: number | undefined): string {
  if (playerCombatLevel === undefined || npcLevel === playerCombatLevel) return NPC_LEVEL_COLORS.equal;
  return npcLevel < playerCombatLevel ? NPC_LEVEL_COLORS.lower : NPC_LEVEL_COLORS.higher;
}
