import type React from 'react';
import { useLayoutEffect, useMemo, useState } from 'react';
import { useDisplayTimeline } from '../contexts/DisplayTimelineContext';
import type { XpSkill } from '../core/events/types';
import type { ReplayDisplayFrame } from '../core/ReplayRecorder';
import type { UIPosition } from '../hooks/usePersistedSettings';
import type { XpDropsOrbSlot } from '../layout/topChromeLayout';
import { HITSPLAT_SPRITE_BY_TYPE } from '../render/components/hitsplatSprites';
import { OSRS_TICK_MS } from '../types/simulation';
import type { ExclusionRect } from './DraggablePanel';
import { DraggablePanel } from './DraggablePanel';
import { PixelSprite } from './PixelSprite';
import { PanelContentScaleProvider, usePanelContentScale } from './panelContentScale';
import { FADE_START_FRACTION, LIFETIME_MS, STACK_SPACING_PX, type XpDropEntry, XpDropProjection } from './xpDrops';
import './XpDropOverlay.css';

/**
 * Visual/behavioral parity target: the Plugin Hub "Customizable XP drops"
 * plugin (l2-/template-plugin, CustomizableXpDropsPlugin) at its defaults:
 *   - RuneScape Bold, white text with a hard shadow
 *   - drops rise straight up (default ~44 px/s) and live ~2s
 *   - alpha is full for the first 80% of the lifetime, then fades linearly
 *   - GROUPED (default): one drop per attack — summed amount, one icon per
 *     skill (2px gaps, icons sized to the font height)
 *   - UNGROUPED: one drop per skill, released 400ms apart (the plugin's
 *     20-frame groupedDelay), predicted hit attached to the first drop
 *   - the predicted hit, when shown, is a damage splat above the XP row
 *     carrying the attack's estimated hit, as the client's own hitsplat does
 *
 * Drops are right-aligned on one fixed right edge (the overlay's anchor) and rise as a block, so
 * a stack of them reads as one column with the numbers lining up.
 *
 * The sim emits one pre-grouped `xp_drop` event per player attack on the
 * ATTACK tick (see PlayerAutoAttackSystem). The drops on screen are a
 * projection of the displayed history (`xpDrops.ts`) at the displayed clock, so
 * live play and replay draw the same thing at the same simulation time, a seek
 * rebuilds the drops that were mid-flight at that moment, and a paused clock
 * holds them where they are.
 *
 * Because the panel is empty space most of the time it is fully click-through;
 * DraggablePanel makes its footprint visible and grabbable while Alt is held.
 *
 * Animation is direct-DOM from an imperative subscription to the timeline (no
 * per-frame React renders), matching how DraggablePanel and the drag
 * live-follow already work.
 */

/** Panel geometry: drops spawn near the bottom edge and rise through the box. */
export const XP_DROP_PANEL = { width: 170, height: 130 } as const;
const PANEL_WIDTH = XP_DROP_PANEL.width;
const PANEL_HEIGHT = XP_DROP_PANEL.height;
const SPAWN_BOTTOM_OFFSET_PX = 24;

/**
 * A drop that carries the hit splat is two rows tall: a 23px splat and its number, 2px of gap,
 * then the 25px skill-icon row. The next drop starts this far above the previous one so the two
 * do not overlap on the way up.
 */
const HIT_STACK_SPACING_PX = 50;

/** Default slot: left of the minimap/orb cluster. */
const DEFAULT_POSITION: UIPosition = { x: 235, y: 96, anchorX: 'right', anchorY: 'top' };

const SKILL_ICON_URL: Record<XpSkill, string> = {
  attack: '/assets/ui/skill-attack.png',
  strength: '/assets/ui/skill-strength.png',
  defence: '/assets/ui/skill-defence.png',
  ranged: '/assets/ui/skill-ranged.png',
  magic: '/assets/ui/skill-magic.png',
  hitpoints: '/assets/ui/skill-hitpoints.png',
};

const XP_FORMAT = new Intl.NumberFormat('en-US');

interface XpDropOverlayProps {
  overlayScale?: number;
  /** Replay fit affects raster density, never the panel's logical geometry. */
  overlayOuterScale?: number;
  enabled: boolean;
  showPredictedHit: boolean;
  grouped: boolean;
  showIcons: boolean;
  /** Upward drift speed in px per second of displayed simulation time. */
  speed: number;
  /** Where the drops appear, relative to the panel's bottom centre, in panel pixels. The block is right-aligned to that point. */
  offsetX?: number;
  offsetY?: number;
  /**
   * Keeps the drops beside the orb column: ignores `position` and both offsets, locks the panel
   * and places the drop column on the live `orbSlot`. The Boss Health Bar's sibling: a live slot
   * rather than a saved pixel position, so restarts and resizes cannot strand it.
   */
  anchorToOrbs?: boolean;
  /**
   * The drop column's live slot when `anchorToOrbs` is on: its right edge, the block's top at
   * spawn, and the clip line it disappears at while rising. Derive it from the measured minimap
   * with `topChromeLayout.ts` `xpDropsOrbSlot`.
   */
  orbSlot?: XpDropsOrbSlot;
  /** Persisted panel position; null = DEFAULT_POSITION. */
  position?: UIPosition | null;
  onPositionChange?: (position: UIPosition) => void;
  /** Mobile layout: pinned at its native place (osmHud). */
  locked?: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
  exclusionRects?: ExclusionRect[];
}

interface DropNode {
  el: HTMLDivElement | null;
  readonly drop: XpDropEntry;
  transform: string;
  opacity: string;
  generation: number;
}

function DropContent({
  drop,
  showIcons,
  showPredictedHit,
  overlayOuterScale,
}: {
  drop: XpDropEntry;
  showIcons: boolean;
  showPredictedHit: boolean;
  overlayOuterScale: number;
}) {
  const appliedZoom = usePanelContentScale();
  const total = drop.skills.reduce((sum, skill) => sum + skill.amount, 0);
  const showHit = showPredictedHit && drop.predictedHit > 0;
  return (
    <PanelContentScaleProvider value={appliedZoom * overlayOuterScale}>
      {/* Natural sprite dimensions preserve the original 1× layout. */}
      {showHit && (
        <span className="xp-drop__row">
          <PixelSprite className="xp-drop__splat" src={HITSPLAT_SPRITE_BY_TYPE.damage} alt="damage" />
          <span className="xp-drop__damage">{XP_FORMAT.format(drop.predictedHit)}</span>
        </span>
      )}
      <span className="xp-drop__row">
        {showIcons &&
          drop.skills.map(({ skill }) => (
            <PixelSprite key={skill} className="xp-drop__icon" src={SKILL_ICON_URL[skill]} alt={skill} />
          ))}
        <span className="xp-drop__text">{XP_FORMAT.format(total)}</span>
      </span>
    </PanelContentScaleProvider>
  );
}

function dropOpacity(ageMs: number): string {
  const fadeAge = ageMs / LIFETIME_MS;
  return fadeAge <= FADE_START_FRACTION
    ? '1'
    : String(Math.max(0, 1 - (fadeAge - FADE_START_FRACTION) / (1 - FADE_START_FRACTION)));
}

export const XpDropOverlay: React.FC<XpDropOverlayProps> = ({
  overlayScale = 1,
  overlayOuterScale = 1,
  enabled,
  showPredictedHit,
  grouped,
  showIcons,
  speed,
  offsetX = 0,
  offsetY = 0,
  anchorToOrbs = false,
  orbSlot,
  position,
  onPositionChange,
  locked,
  viewportWidth,
  viewportHeight,
  exclusionRects,
}) => {
  const [renderedNodes, setRenderedNodes] = useState<readonly DropNode[]>([]);
  const timeline = useDisplayTimeline();
  const anchored = anchorToOrbs && orbSlot !== undefined;
  // The orb slot owns the position; the per-panel nudges would only fight it.
  const effectiveOffsetX = anchored ? 0 : offsetX;
  const effectiveOffsetY = anchored ? 0 : offsetY;
  // The drops' own right edge is the panel's bottom centre, so the panel is placed half a panel
  // left of the orb column. The panel's top is the clip line; the block's top starts at the slot's
  // start line and rises until the clip line cuts it off.
  const travelLogical = anchored && orbSlot ? Math.max(0, (orbSlot.startY - orbSlot.fadeY) / overlayScale) : 0;
  const defaultPosition = useMemo<UIPosition>(
    () =>
      anchored && orbSlot
        ? {
            x: Math.round(orbSlot.x - (PANEL_WIDTH / 2) * overlayScale),
            y: orbSlot.fadeY,
            anchorX: 'left',
            anchorY: 'top',
          }
        : DEFAULT_POSITION,
    [anchored, orbSlot, overlayScale],
  );

  // Projection changes rebuild the rows; React updates their text and icons.
  useLayoutEffect(() => {
    if (!enabled || !timeline) return;
    const projection = new XpDropProjection();
    const options = { grouped, speed, stackSpacingPx: showPredictedHit ? HIT_STACK_SPACING_PX : STACK_SPACING_PX };
    // `XpDropEntry.key` is unique only within one recording: every run numbers
    // its events from the same seed, so a loaded replay's first attack shares a
    // key with the last run's and must not inherit its row data.
    const nodes = new Map<string, DropNode>();
    let history: readonly ReplayDisplayFrame[] | undefined;
    let generation = 0;

    const draw = (): void => {
      let membershipChanged = false;
      const snapshot = timeline.getSnapshot();
      generation += 1;
      if (snapshot) {
        if (snapshot.history !== history) {
          history = snapshot.history;
          membershipChanged = true;
          nodes.clear();
        }
        const nowMs = snapshot.tick * OSRS_TICK_MS;
        for (const drop of projection.sample(snapshot, options)) {
          let node = nodes.get(drop.key);
          if (!node) {
            node = { el: null, drop, generation, transform: '', opacity: '' };
            nodes.set(drop.key, node);
            membershipChanged = true;
          }
          node.generation = generation;
          const ageMs = nowMs - drop.bornAtMs;
          const rise = (ageMs / 1000) * speed;
          // Right-aligned: the drop's own right edge is the anchor, so only the rise moves it.
          node.transform = `translate(0, ${(drop.startOffsetPx - rise).toFixed(2)}px)`;
          node.opacity = dropOpacity(ageMs);
          if (node.el) {
            node.el.style.transform = node.transform;
            node.el.style.opacity = node.opacity;
          }
        }
      }
      for (const [key, node] of nodes) {
        if (node.generation !== generation) {
          nodes.delete(key);
          membershipChanged = true;
        }
      }
      // React alone owns the rows; clock-only updates just paint their existing refs.
      if (membershipChanged) setRenderedNodes([...nodes.values()]);
    };

    draw();
    const unsubscribe = timeline.subscribe(draw);
    return () => {
      unsubscribe();
      setRenderedNodes([]);
    };
  }, [enabled, timeline, grouped, speed, showPredictedHit]);

  if (!enabled) return null;

  return (
    <DraggablePanel
      defaultPosition={defaultPosition}
      defaultInFrame={anchored}
      position={anchored ? undefined : (position ?? undefined)}
      width={PANEL_WIDTH}
      height={PANEL_HEIGHT}
      scale={overlayScale}
      // Sized by Auto alone: Alt+scroll over it is taken and does nothing, so it never
      // reaches the camera or a panel underneath.
      scaleLocked
      onPositionChange={anchored ? undefined : onPositionChange}
      locked={locked || anchored}
      viewportWidth={viewportWidth}
      viewportHeight={viewportHeight}
      exclusionRects={exclusionRects}
      pointerPassthrough
      altHintLabel="XP drops"
      dataTutorial="xp-drops-panel"
    >
      <div className="xp-drop-panel">
        <div className={`xp-drop-clip${anchored ? ' xp-drop-clip--anchored' : ''}`}>
          <div
            className="xp-drop-overlay"
            style={{
              left: `calc(50% ${effectiveOffsetX < 0 ? '-' : '+'} ${Math.abs(effectiveOffsetX)}px)`,
              top: anchored ? travelLogical : PANEL_HEIGHT - SPAWN_BOTTOM_OFFSET_PX + effectiveOffsetY,
            }}
            aria-hidden="true"
          >
            {renderedNodes.map((node) => (
              <div
                key={node.drop.key}
                className="xp-drop"
                ref={(el) => {
                  node.el = el;
                  // Seed at the latest displayed age before paint, including a seek mid-flight.
                  if (el) {
                    el.style.transform = node.transform;
                    el.style.opacity = node.opacity;
                  }
                }}
              >
                <DropContent
                  drop={node.drop}
                  showIcons={showIcons}
                  showPredictedHit={showPredictedHit}
                  overlayOuterScale={overlayOuterScale}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DraggablePanel>
  );
};
