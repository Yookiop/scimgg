import type { TickEvents } from '../../core/events/TickEvents';
import { DUKE_CUE_EVENT } from '../../types/duke';
import type { Coordinate } from '../../types/simulation';

export type DukeCue =
  | 'feed'
  | 'wake'
  | 'slamWindup'
  | 'slam'
  | 'gazeWindup'
  | 'gazeAvoided'
  | 'gazeFailed'
  | 'magicLaunch'
  | 'magic'
  | 'ventLaunch'
  | 'vent'
  | 'ventIdle'
  | 'bile'
  | 'orbSpawn'
  | 'orbHit'
  | 'orbEnd'
  | 'dukeHit'
  | 'defeat';

export function emitDukeCue(tickEvents: TickEvents, cue: DukeCue, position?: Coordinate): void {
  tickEvents.emit({ type: DUKE_CUE_EVENT, cue, ...(position ? { position } : {}) });
}
