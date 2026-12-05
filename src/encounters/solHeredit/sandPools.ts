import { MOLTEN_SAND_LOC_ID } from '../../npcs/colosseum/constants';
import { FLOOR_EFFECT_DEPTH_BIAS } from '../../render/effects/spotAnimRenderPolicy';
import type { SceneObjectLocData } from '../../render/graphics/SceneObjectRenderer';
import type { SceneObjectSpec } from '../../render/graphics/sceneObjectTypes';
import { LocModelType } from '../../rs/config/loctype/LocModelType';
import type { Coordinate } from '../../types/simulation';

const IDENTITY = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

/**
 * The captures turn pools 0-3 at random (Sol's sand, and capture A's 50743 pools). Deriving it from
 * the tile keeps a pool looking the same every frame and breaks up the tiling without spending
 * encounter RNG on something purely cosmetic.
 */
export const sandPoolRotation = ([x, y]: Readonly<Coordinate>) => Math.abs(x * 3 + y * 7) % 4;

/**
 * Each burning tile's `colosseum_holy_fire` LOC, for Sol's fight and for a Sol Heredit swapped in for
 * JalTok-Jad below Zuk's 480 HP. `seqId` starts the removal animation (`MOLTEN_SAND_DESPAWN_SEQ_ID`
 * when his own encounter clears the pools).
 */
export function sandPoolSpecs(
  tiles: readonly Readonly<Coordinate>[],
  options: { readonly seqId?: number; readonly animationStartTick?: number } = {},
): readonly SceneObjectSpec<SceneObjectLocData>[] {
  return tiles.map(([x, y]) => {
    const id = `sol-sand-${x}-${y}`;
    return {
      id,
      meshId: id,
      materialId: 'osrs-npc',
      modelMatrix: IDENTITY(),
      lifecycle: { kind: 'sync' },
      classification: 'groundDecal',
      // The pool is coplanar with the arena floor; the default decal bias still lets it flicker.
      style: { depthBias: FLOOR_EFFECT_DEPTH_BIAS },
      data: {
        kind: 'loc',
        locId: MOLTEN_SAND_LOC_ID,
        modelType: LocModelType.NORMAL,
        rotation: sandPoolRotation([x, y]),
        seqId: options.seqId ?? -1,
        localX: x,
        localY: y,
        ...(options.animationStartTick !== undefined ? { animationStartTick: options.animationStartTick } : {}),
      },
    } satisfies SceneObjectSpec<SceneObjectLocData>;
  });
}
