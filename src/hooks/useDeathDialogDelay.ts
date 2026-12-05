import { useEffect, useState } from 'react';

/**
 * The death screen waits this long after the failure, so the player sees the death animation before
 * the popup takes over. A new run clears it; a replay exit reuses a timer that already fired.
 */
export const DEATH_DIALOG_DELAY_MS = 2000;

/** `ready` turns true once the run has been failed for `DEATH_DIALOG_DELAY_MS`. */
export function useDeathDialogDelay(failed: boolean): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!failed) {
      setReady(false);
      return;
    }
    const timeout = setTimeout(() => setReady(true), DEATH_DIALOG_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [failed]);

  return ready;
}
