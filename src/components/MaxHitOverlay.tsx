import type React from 'react';
import type { SimulationEngine } from '../core/SimulationEngine';
import type { UIPosition } from '../hooks/usePersistedSettings';
import { BOSS_HEALTH_BAR_WIDTH } from './BossHealthBarOverlay';
import type { ExclusionRect } from './DraggablePanel';
import { DraggablePanel } from './DraggablePanel';
import './MaxHitOverlay.css';

/**
 * Max Hit — the highest hit your current attack can land.
 *
 * Live, the engine's target-based projection answers it, so target effects count (a Twisted bow
 * scales with the target's Magic level, a weakness adds damage); with no target, as in the lobby
 * while a loadout is being changed, the player's own gear, boosts and prayer answer instead. A
 * replay uses the frame's recorded maximum, since the live engine's player is not the one on
 * screen.
 */

const PANEL_WIDTH = BOSS_HEALTH_BAR_WIDTH;
/** A 32px figure inside 8px padding and the 1px border, on the 4px grid. */
export const MAX_HIT_PANEL_HEIGHT = 50;

/** Default slot: the left column's DPS helper slot, beside the boss bar and clear of the minimap. */
const DEFAULT_POSITION: UIPosition = { x: 104, y: 248, anchorX: 'left', anchorY: 'top' };

interface MaxHitOverlayProps {
  overlayScale?: number;
  engine: SimulationEngine | null;
  /** A replay frame's recorded projection: `undefined` live, `null` when the frame has none. */
  dpsProjection?: ReturnType<SimulationEngine['getAdjustedTheoreticalDps']>;
  visible: boolean;
  /** Persisted panel position; null = DEFAULT_POSITION. */
  position?: UIPosition | null;
  onPositionChange?: (position: UIPosition) => void;
  /** Mobile layout: pinned in ordinary play (see mobileLayoutEdit). */
  locked?: boolean;
  /** Mobile layout's "Edit layout": dragged by a plain press, touch included. */
  editDrag?: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
  exclusionRects?: ExclusionRect[];
}

export const MaxHitOverlay: React.FC<MaxHitOverlayProps> = ({
  overlayScale = 1,
  engine,
  dpsProjection,
  visible,
  position,
  onPositionChange,
  locked,
  editDrag,
  viewportWidth,
  viewportHeight,
  exclusionRects,
}) => {
  if (!visible) return null;

  const maxHit = dpsProjection === undefined ? (engine?.getCurrentMaxHit() ?? null) : (dpsProjection?.maxHit ?? null);
  const text = maxHit === null ? '—' : String(maxHit);

  return (
    <DraggablePanel
      defaultPosition={DEFAULT_POSITION}
      position={position ?? undefined}
      width={PANEL_WIDTH}
      height={MAX_HIT_PANEL_HEIGHT}
      scale={overlayScale}
      // Sized by Auto alone: Alt+scroll over it is taken and does nothing, so it never
      // reaches the camera or a panel underneath.
      scaleLocked
      onPositionChange={onPositionChange}
      locked={locked}
      editDrag={editDrag}
      viewportWidth={viewportWidth}
      viewportHeight={viewportHeight}
      exclusionRects={exclusionRects}
      pointerPassthrough
      altHintLabel="Max Hit"
      dataTutorial="max-hit-overlay"
    >
      <div
        className="max-hit"
        role="img"
        aria-label={maxHit === null ? 'Max hit unavailable: no usable weapon, ammo or runes' : `Max hit ${maxHit}`}
      >
        <span className="max-hit__title">Max hit</span>
        <span className="max-hit__value">{text}</span>
      </div>
    </DraggablePanel>
  );
};
