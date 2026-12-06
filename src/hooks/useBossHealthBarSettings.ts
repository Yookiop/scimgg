import { useCallback, useEffect, useRef, useState } from 'react';
import { loadSetting, saveSetting } from '../util/storage';
import { parseStoredPosition, type UIPosition } from './usePersistedSettings';

const STORAGE_KEY = 'osrs-boss-health-bar';

/** The plugin's size control, in percent of the bar's authored size. */
export const BOSS_HEALTH_BAR_SIZE_MIN = 50;
export const BOSS_HEALTH_BAR_SIZE_MAX = 200;

interface BossHealthBarStorage {
  enabled: boolean;
  showName: boolean;
  showValues: boolean;
  showPercentage: boolean;
  /**
   * The RuneLite-style simple bar: the name centred above a tall bar with the
   * hitpoints printed inside it, instead of the name/readout row above a thin track.
   */
  simplified: boolean;
  /** Whole-bar size in percent: the name, hitpoints and track scale together. */
  size: number;
  /** The panel background's opacity in percent: 0 is invisible, 100 is fully opaque. */
  backgroundOpacity: number;
  /**
   * Panel position; null = default slot near the top of the viewport.
   * Desktop layouts only: the Mobile layout draws this overlay at its native place
   * (osmHud) and never reads or writes it.
   */
  position: UIPosition | null;
}

/** The HUD glass's own alpha: the default keeps the bar looking as it always has. */
export const BOSS_HEALTH_BAR_DEFAULT_OPACITY = 88;

export const BOSS_HEALTH_BAR_DEFAULTS: BossHealthBarStorage = {
  enabled: true,
  showName: true,
  showValues: true,
  showPercentage: false,
  simplified: true,
  // A compact RuneLite-style bar tucked against the viewport's top-left corner, under the action
  // line: 90% of the authored size on 20% glass.
  size: 90,
  backgroundOpacity: 20,
  position: { x: 6.49, y: 38.46, anchorX: 'left', anchorY: 'top' },
};

function clampSize(value: number): number {
  return Math.min(BOSS_HEALTH_BAR_SIZE_MAX, Math.max(BOSS_HEALTH_BAR_SIZE_MIN, Math.round(value)));
}

function clampOpacity(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

function storedNumber(value: unknown, fallback: number, clamp: (value: number) => number): number {
  return typeof value === 'number' && Number.isFinite(value) ? clamp(value) : fallback;
}

function load(): BossHealthBarStorage {
  const stored = loadSetting<Record<string, unknown>>(STORAGE_KEY);
  if (!stored) return { ...BOSS_HEALTH_BAR_DEFAULTS };

  return {
    enabled: typeof stored.enabled === 'boolean' ? stored.enabled : BOSS_HEALTH_BAR_DEFAULTS.enabled,
    showName: typeof stored.showName === 'boolean' ? stored.showName : BOSS_HEALTH_BAR_DEFAULTS.showName,
    showValues: typeof stored.showValues === 'boolean' ? stored.showValues : BOSS_HEALTH_BAR_DEFAULTS.showValues,
    showPercentage:
      typeof stored.showPercentage === 'boolean' ? stored.showPercentage : BOSS_HEALTH_BAR_DEFAULTS.showPercentage,
    simplified: typeof stored.simplified === 'boolean' ? stored.simplified : BOSS_HEALTH_BAR_DEFAULTS.simplified,
    size: storedNumber(stored.size, BOSS_HEALTH_BAR_DEFAULTS.size, clampSize),
    backgroundOpacity: storedNumber(stored.backgroundOpacity, BOSS_HEALTH_BAR_DEFAULTS.backgroundOpacity, clampOpacity),
    // The one stored-position reader (usePersistedSettings).
    position: parseStoredPosition(stored.position) ?? BOSS_HEALTH_BAR_DEFAULTS.position,
  };
}

export function useBossHealthBarSettings() {
  const [state, setState] = useState<BossHealthBarStorage>(load);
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

  const toggleName = useCallback(() => {
    setState((prev) => ({ ...prev, showName: !prev.showName }));
  }, []);

  const toggleValues = useCallback(() => {
    setState((prev) => ({ ...prev, showValues: !prev.showValues }));
  }, []);

  const togglePercentage = useCallback(() => {
    setState((prev) => ({ ...prev, showPercentage: !prev.showPercentage }));
  }, []);

  const toggleSimplified = useCallback(() => {
    setState((prev) => ({ ...prev, simplified: !prev.simplified }));
  }, []);

  const setSize = useCallback((size: number) => {
    setState((prev) => ({ ...prev, size: clampSize(size) }));
  }, []);

  const setBackgroundOpacity = useCallback((backgroundOpacity: number) => {
    setState((prev) => ({ ...prev, backgroundOpacity: clampOpacity(backgroundOpacity) }));
  }, []);

  const setPosition = useCallback((position: UIPosition | null) => {
    setState((prev) => ({ ...prev, position }));
  }, []);

  return {
    enabled: state.enabled,
    showName: state.showName,
    showValues: state.showValues,
    showPercentage: state.showPercentage,
    simplified: state.simplified,
    size: state.size,
    backgroundOpacity: state.backgroundOpacity,
    position: state.position,
    toggleEnabled,
    toggleName,
    toggleValues,
    togglePercentage,
    toggleSimplified,
    setSize,
    setBackgroundOpacity,
    setPosition,
  } as const;
}
