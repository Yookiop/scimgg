export interface ZukPublicState {
  readonly setTimer: number | null;
  readonly timerPaused: boolean;
  readonly enraged: boolean;
  readonly jadSpawned: boolean;
  readonly shieldX: number;
  readonly shieldMovingEast: boolean;
  /** Next-tick glyph x, including holds: Zuk checks before that tick's player movement. */
  readonly shieldNextX: number | null;
  /**
   * Molten-sand pools left by a Sol Heredit swapped in for JalTok-Jad (`solHereditSand`); absent in
   * recordings made before he could bring them. Drawn as ground LOCs by the Inferno scene controller.
   */
  readonly solSandTiles?: readonly (readonly [number, number])[];
}

export type ZukVisuals = Record<string, never>;
