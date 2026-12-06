import { useCallback, useEffect, useRef, useState } from 'react';
import { loadSetting, saveSetting } from '../util/storage';
import { parseStoredPosition, type UIPosition } from './usePersistedSettings';

const STORAGE_KEY = 'osrs-xp-drops';

/** Speed bounds match the useful range of the RuneLite plugin's config. */
const MIN_SPEED = 10;
const MAX_SPEED = 200;

/** Size of the drops and their numbers, relative to the layout's own scale. */
export const XP_DROP_SCALE_MIN = 0.5;
export const XP_DROP_SCALE_MAX = 4;
/** How far the drops may be moved from the panel's own anchor, in panel pixels. */
export const XP_DROP_OFFSET_LIMIT = 1000;

interface XpDropStorage {
  enabled: boolean;
  /** Append the attack's rolled damage as " (N)" — RuneLite "predicted hit". */
  showPredictedHit: boolean;
  /** One merged drop per attack (icons OR'd, amounts summed) vs one drop per skill. */
  grouped: boolean;
  showIcons: boolean;
  /** Upward drift speed in px/s (plugin default: 44). */
  speed: number;
  /** Multiplier on the panel's layout scale: bigger text, bigger icons, bigger box. */
  scale: number;
  /**
   * Keep the drops beside the orb column, on a live slot rather than a saved pixel position, so
   * restarts and resizes cannot strand them. On, the position and offsets are ignored.
   */
  anchorToOrbs: boolean;
  /** Where the drops appear, relative to the panel's bottom centre (Alt+drag moves the panel). */
  offsetX: number;
  offsetY: number;
  /**
   * Panel position; null = default slot left of the minimap/orb cluster.
   * Desktop layouts only: the Mobile layout draws this overlay at its native place
   * (osmHud) and never reads or writes it.
   */
  position: UIPosition | null;
}

export const XP_DROP_DEFAULTS: XpDropStorage = {
  enabled: true,
  showPredictedHit: true,
  grouped: true,
  showIcons: true,
  speed: 44,
  scale: 1.25,
  anchorToOrbs: true,
  offsetX: 28,
  offsetY: 0,
  position: { x: 173.03, y: 3.59, anchorX: 'right', anchorY: 'top' },
};

function clampSpeed(speed: number): number {
  return Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
}

function clampScale(scale: number): number {
  return Math.max(XP_DROP_SCALE_MIN, Math.min(XP_DROP_SCALE_MAX, scale));
}

function clampOffset(offset: number): number {
  return Math.round(Math.max(-XP_DROP_OFFSET_LIMIT, Math.min(XP_DROP_OFFSET_LIMIT, offset)));
}

function numberOr(value: unknown, fallback: number, clamp: (v: number) => number): number {
  return typeof value === 'number' && Number.isFinite(value) ? clamp(value) : fallback;
}

function load(): XpDropStorage {
  const stored = loadSetting<Record<string, unknown>>(STORAGE_KEY);
  if (!stored) return XP_DROP_DEFAULTS;

  return {
    enabled: typeof stored.enabled === 'boolean' ? stored.enabled : XP_DROP_DEFAULTS.enabled,
    showPredictedHit:
      typeof stored.showPredictedHit === 'boolean' ? stored.showPredictedHit : XP_DROP_DEFAULTS.showPredictedHit,
    grouped: typeof stored.grouped === 'boolean' ? stored.grouped : XP_DROP_DEFAULTS.grouped,
    showIcons: typeof stored.showIcons === 'boolean' ? stored.showIcons : XP_DROP_DEFAULTS.showIcons,
    speed: typeof stored.speed === 'number' ? clampSpeed(stored.speed) : XP_DROP_DEFAULTS.speed,
    scale: numberOr(stored.scale, XP_DROP_DEFAULTS.scale, clampScale),
    anchorToOrbs: typeof stored.anchorToOrbs === 'boolean' ? stored.anchorToOrbs : XP_DROP_DEFAULTS.anchorToOrbs,
    offsetX: numberOr(stored.offsetX, XP_DROP_DEFAULTS.offsetX, clampOffset),
    offsetY: numberOr(stored.offsetY, XP_DROP_DEFAULTS.offsetY, clampOffset),
    // The one stored-position reader (usePersistedSettings).
    position: parseStoredPosition(stored.position) ?? XP_DROP_DEFAULTS.position,
  };
}

export function useXpDropSettings() {
  const [state, setState] = useState<XpDropStorage>(load);
  const isInitial = useRef(true);

  useEffect(() => {
    if (isInitial.current) {
      isInitial.current = false;
      return;
    }
    saveSetting(STORAGE_KEY, state);
  }, [state]);

  const toggleEnabled = useCallback(() => {
    setState((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const togglePredictedHit = useCallback(() => {
    setState((prev) => ({ ...prev, showPredictedHit: !prev.showPredictedHit }));
  }, []);

  const toggleGrouped = useCallback(() => {
    setState((prev) => ({ ...prev, grouped: !prev.grouped }));
  }, []);

  const toggleIcons = useCallback(() => {
    setState((prev) => ({ ...prev, showIcons: !prev.showIcons }));
  }, []);

  const toggleAnchorToOrbs = useCallback(() => {
    setState((prev) => ({ ...prev, anchorToOrbs: !prev.anchorToOrbs }));
  }, []);

  const setSpeed = useCallback((speed: number) => {
    setState((prev) => ({ ...prev, speed: clampSpeed(speed) }));
  }, []);

  const setScale = useCallback((scale: number) => {
    setState((prev) => ({ ...prev, scale: clampScale(scale) }));
  }, []);

  const setOffset = useCallback((axis: 'x' | 'y', offset: number) => {
    setState((prev) =>
      axis === 'x' ? { ...prev, offsetX: clampOffset(offset) } : { ...prev, offsetY: clampOffset(offset) },
    );
  }, []);

  const setPosition = useCallback((position: UIPosition | null) => {
    setState((prev) => ({ ...prev, position }));
  }, []);

  return {
    enabled: state.enabled,
    showPredictedHit: state.showPredictedHit,
    grouped: state.grouped,
    showIcons: state.showIcons,
    speed: state.speed,
    scale: state.scale,
    anchorToOrbs: state.anchorToOrbs,
    offsetX: state.offsetX,
    offsetY: state.offsetY,
    position: state.position,
    toggleEnabled,
    togglePredictedHit,
    toggleGrouped,
    toggleIcons,
    toggleAnchorToOrbs,
    setSpeed,
    setScale,
    setOffset,
    setPosition,
  } as const;
}
