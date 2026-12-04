import { beforeAll, describe, expect, it } from 'vitest';
import { ArchiveObjTypeLoader } from '../../rs/config/objtype/ObjTypeLoader';
import { ArchiveSpotAnimTypeLoader } from '../../rs/config/spotanimtype/SpotAnimTypeLoader';
import { openRealCache, REAL_CACHE_TEST_TIMEOUT_MS, skipWithoutRealCache } from '../../test/helpers/real-cache';

/**
 * The pinned-cache facts behind the Armadyl and Zaryte crossbows and the Tonalztics of Ralos
 * (docs/research/armadyl-zaryte-crossbows-tonalztics.md): their weapon params against the OSRS Wiki
 * infoboxes and which glaive model each named projectile carries.
 */
describe.skipIf(skipWithoutRealCache('pinned'))('ranged special weapons (pinned cache)', () => {
  let objs: ArchiveObjTypeLoader;
  let spotAnims: ArchiveSpotAnimTypeLoader;

  beforeAll(async () => {
    const { cache, info } = await openRealCache([2], 'pinned');
    const config = cache.getIndex(2);
    objs = new ArchiveObjTypeLoader(info, config.getArchive(10));
    spotAnims = new ArchiveSpotAnimTypeLoader(info, config.getArchive(13));
  }, 120_000);

  // The `PARAM_*` ids of `src/types/equipmentStats.ts`: 4 ranged attack, 5-9 defences, 11 prayer,
  // 12 ranged strength (ammunition and thrown weapons), 13 attack range, 14 attack speed.
  it.each([
    // /w/Armadyl_crossbow: +100 ranged, +1 prayer, speed 6, range 8.
    { id: 11785, params: { 4: 100, 11: 1, 13: 8, 14: 6 } },
    // /w/Zaryte_crossbow: +110 ranged, +14/+14/+12/+15/+16 defence, +1 prayer, speed 6, range 8.
    { id: 26374, params: { 4: 110, 5: 14, 6: 14, 7: 12, 8: 15, 9: 16, 11: 1, 13: 8, 14: 6 } },
    // /w/Tonalztics_of_Ralos, charged: +115 ranged, +55 ranged strength, +2 prayer, speed 7, range 7.
    { id: 28922, params: { 4: 115, 11: 2, 12: 55, 13: 7, 14: 7 } },
  ])(
    'gives item $id the wiki infobox stats',
    ({ id, params }) => {
      const cached = objs.load(id).params;
      for (const [param, value] of Object.entries(params)) {
        expect(cached?.get(Number(param)), `${id} param ${param}`).toBe(value);
      }
    },
    REAL_CACHE_TEST_TIMEOUT_MS,
  );

  it(
    'tells the charged glaive (`01`) from the uncharged (`02`) by the named player graphics they share a model with',
    () => {
      const model = (id: number) => spotAnims.load(id).modelId;
      // VFX_GLAIVE_CHARGED_SPECIAL and VFX_GLAIVE_CHARGED_REGULAR, then PROJANIM_GLAIVE_01_*.
      expect([2725, 2734, 2727, 2729].map(model)).toEqual(Array(4).fill(model(2725)));
      // VFX_GLAIVE_UNCHARGED_SPECIAL, then PROJANIM_GLAIVE_02_*.
      expect([2726, 2728, 2730].map(model)).toEqual(Array(3).fill(model(2726)));
      expect(model(2725)).not.toBe(model(2726));
    },
    REAL_CACHE_TEST_TIMEOUT_MS,
  );
});
