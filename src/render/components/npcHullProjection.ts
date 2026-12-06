import { OSRS_NEAR_CLIP } from '../projections/Projection3D';
import type { NpcHitTestData } from '../scene/types';

export interface HullPoint {
  readonly x: number;
  readonly y: number;
}

/** The 2D convex hull of projected points, clockwise, without duplicate endpoints. */
export function convexHull(points: readonly HullPoint[]): HullPoint[] {
  if (points.length <= 1) return [...points];
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (origin: HullPoint, a: HullPoint, b: HullPoint): number =>
    (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x);

  const lower: HullPoint[] = [];
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) lower.pop();
    lower.push(point);
  }
  const upper: HullPoint[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const point = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) upper.pop();
    upper.push(point);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * The vertices a visible face actually uses. A model also stores vertices for faces whose colour
 * marks them invisible (`-2`); projecting those stretches the outline well past the drawn model.
 */
function visibleVertexMask(data: NpcHitTestData): Uint8Array | null {
  const colors = data.faceColors3;
  if (!colors || data.faceCount === 0) return null;
  const mask = new Uint8Array(data.verticesCount);
  for (let face = 0; face < data.faceCount; face++) {
    if (colors[face] === -2) continue;
    mask[data.indices1[face]] = 1;
    mask[data.indices2[face]] = 1;
    mask[data.indices3[face]] = 1;
  }
  return mask;
}

/**
 * Projects one NPC model's vertices through the camera and returns its screen-space convex hull.
 * Mirrors Projection3D's own world-to-screen path, including its near clip: a vertex closer than
 * the clip plane would otherwise project to a huge coordinate and drag the hull across the screen.
 */
export function projectNpcHull(
  hitTestData: NpcHitTestData,
  viewMatrix: Float32Array,
  projectionMatrix: Float32Array,
  width: number,
  height: number,
): HullPoint[] {
  const model = hitTestData.modelMatrix;
  const view = viewMatrix;
  const proj = projectionMatrix;
  const visible = visibleVertexMask(hitTestData);
  const points: HullPoint[] = [];
  for (let i = 0; i < hitTestData.verticesCount; i++) {
    if (visible && visible[i] === 0) continue;
    const x = hitTestData.verticesX[i];
    const y = hitTestData.verticesY[i];
    const z = hitTestData.verticesZ[i];
    const wx = model[0] * x + model[4] * y + model[8] * z + model[12];
    const wy = model[1] * x + model[5] * y + model[9] * z + model[13];
    const wz = model[2] * x + model[6] * y + model[10] * z + model[14];
    const vx = view[0] * wx + view[4] * wy + view[8] * wz + view[12];
    const vy = view[1] * wx + view[5] * wy + view[9] * wz + view[13];
    const vz = view[2] * wx + view[6] * wy + view[10] * wz + view[14];
    if (-vz < OSRS_NEAR_CLIP) continue;
    const px = proj[0] * vx + proj[4] * vy + proj[8] * vz + proj[12];
    const py = proj[1] * vx + proj[5] * vy + proj[9] * vz + proj[13];
    const pw = proj[3] * vx + proj[7] * vy + proj[11] * vz + proj[15];
    if (pw <= 0) continue;
    const ndcX = px / pw;
    const ndcY = py / pw;
    points.push({
      x: (ndcX + 1) * 0.5 * width,
      y: (1 - ndcY) * 0.5 * height,
    });
  }
  return convexHull(points);
}
