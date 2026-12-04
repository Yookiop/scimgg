// @vitest-environment happy-dom

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SimulationEngine } from '../../core/SimulationEngine';
import { LobbyEncounter } from '../../encounters/lobby/LobbyEncounter';
import type { Coordinate } from '../../types/simulation';
import { MaxHitOverlay } from '../MaxHitOverlay';

const PLAYER_POSITION: Coordinate = [31, 25];

afterEach(cleanup);

function lobbyEngine(): SimulationEngine {
  return new SimulationEngine({ encounter: new LobbyEncounter(), startPos: PLAYER_POSITION });
}

function readout(container: HTMLElement): string | null | undefined {
  return container.querySelector('.max-hit__value')?.textContent;
}

describe('MaxHitOverlay', () => {
  it("shows the player's own max hit without a target, so it works in the lobby", () => {
    const engine = lobbyEngine();
    const expected = engine.getPlayerMaxHit();
    if (expected === null) throw new TypeError('Expected the default loadout to have a max hit');

    const view = render(<MaxHitOverlay engine={engine} visible />);

    expect(readout(view.container)).toBe(String(expected));
    expect(engine.getCurrentMaxHit()).toBe(expected);
    expect(view.container.querySelector('[data-tutorial="max-hit-overlay"]')).not.toBeNull();
  });

  it('asks the engine for the target-scaled maximum in live play', () => {
    // The live number is the attack's real maximum against the target on screen, not the bare
    // gear-and-boosts base (a Twisted bow against a high-Magic target lands well above it).
    const engine = { getCurrentMaxHit: () => 72 } as unknown as SimulationEngine;

    const view = render(<MaxHitOverlay engine={engine} visible />);

    expect(readout(view.container)).toBe('72');
  });

  it("uses a replay frame's recorded maximum instead of the live engine", () => {
    const engine = lobbyEngine();
    const recorded = {
      dps: 1,
      maxHit: 30,
      accuracy: 0.5,
      style: 'melee_slash',
      attackSpeedTicks: 4,
      attackIntervalSeconds: 2.4,
      expectedRolledDamagePerAttack: 10,
      expectedAppliedDamagePerAttack: 10,
      maximumRolledDamagePerAttack: 30,
      maximumAppliedDamagePerAttack: 30,
      outgoingDamageMultiplier: 1,
      specialAttackDamageMultiplier: 1,
      baseAttackRoll: 1,
      baseDefenceRoll: 1,
      baseMaxHit: 42,
      profileMaxHit: 30,
      hits: [],
    } as const;

    const view = render(<MaxHitOverlay engine={engine} dpsProjection={recorded} visible />);

    expect(readout(view.container)).toBe('30');
  });

  it('shows a dash for a replay frame recorded without a projection', () => {
    const view = render(<MaxHitOverlay engine={lobbyEngine()} dpsProjection={null} visible />);

    expect(readout(view.container)).toBe('—');
    expect(view.container.querySelector('.max-hit')?.getAttribute('aria-label')).toContain('unavailable');
  });

  it('renders nothing while the plugin is off', () => {
    const view = render(<MaxHitOverlay engine={lobbyEngine()} visible={false} />);

    expect(view.container.firstChild).toBeNull();
  });
});
