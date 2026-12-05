/**
 * Boss combinations the game never offers, for the encounter picker's "?" entry.
 *
 * Deliberately empty: the entry opens a shell until the first experiment is built, and this list
 * is where it lands. A combination may only be listed once its own encounter and arena exist —
 * the picker has nothing to start otherwise.
 */
export interface ExperimentalCombination {
  readonly id: string;
  readonly name: string;
  /** What the combination changes, in one sentence. */
  readonly description: string;
}

export const EXPERIMENTAL_COMBINATIONS: readonly ExperimentalCombination[] = [];
