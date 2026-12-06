import { describe, expect, it } from 'vitest';
import type { NpcHitTestData } from '../../scene/types';
import { convexHull, projectNpcHull } from '../npcHullProjection';

const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

function points(pairs: number[][]) {
  return pairs.map(([x, y]) => ({ x, y }));
}

describe('convexHull', () => {
  it('keeps only the corners of a point cloud', () => {
    expect(
      convexHull(
        points([
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
          [5, 5],
        ]),
      ),
    ).toEqual(
      points([
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
      ]),
    );
  });

  it('passes through one point, and no points', () => {
    expect(convexHull(points([[3, 4]]))).toEqual(points([[3, 4]]));
    expect(convexHull([])).toEqual([]);
  });
});

describe('projectNpcHull', () => {
  const MODEL = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -1, 1]);

  it('projects the model square into the viewport and returns its outline', () => {
    const hitTestData = {
      verticesX: new Int32Array([-1, -1, 1, 1, 0]),
      verticesY: new Int32Array([-1, 1, 1, -1, 0]),
      verticesZ: new Int32Array(5),
      verticesCount: 5,
      indices1: new Int32Array(0),
      indices2: new Int32Array(0),
      indices3: new Int32Array(0),
      faceCount: 0,
      faceColors3: null,
      modelMatrix: MODEL,
    } satisfies NpcHitTestData;

    const hull = projectNpcHull(hitTestData, IDENTITY, IDENTITY, 100, 100).sort((a, b) => a.x - b.x || a.y - b.y);

    expect(hull).toEqual(
      points([
        [0, 0],
        [0, 100],
        [100, 0],
        [100, 100],
      ]),
    );
  });

  it('leaves out vertices that only invisible faces use', () => {
    const data = {
      verticesX: new Int32Array([-1, -1, 1, 1]),
      verticesY: new Int32Array([-1, 1, 1, -1]),
      verticesZ: new Int32Array(4),
      verticesCount: 4,
      indices1: new Int32Array([0, 0]),
      indices2: new Int32Array([1, 2]),
      indices3: new Int32Array([2, 3]),
      faceCount: 2,
      faceColors3: new Int32Array([1000, -2]),
      modelMatrix: MODEL,
    } satisfies NpcHitTestData;

    const hull = projectNpcHull(data, IDENTITY, IDENTITY, 100, 100);

    // The fourth corner (100, 100) only belongs to the invisible face.
    expect(hull).toEqual(
      points([
        [0, 0],
        [100, 0],
        [0, 100],
      ]),
    );
  });

  it('drops vertices inside the near clip instead of stretching the hull across the screen', () => {
    const square = {
      verticesX: new Int32Array([-1, -1, 1, 1, 0]),
      verticesY: new Int32Array([-1, 1, 1, -1, 0]),
      verticesZ: new Int32Array(5),
      verticesCount: 5,
      indices1: new Int32Array(0),
      indices2: new Int32Array(0),
      indices3: new Int32Array(0),
      faceCount: 0,
      faceColors3: null,
      modelMatrix: MODEL,
    } satisfies NpcHitTestData;
    // Shifts the model behind the camera plane, where nothing may be drawn.
    const behind = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1]);

    expect(projectNpcHull(square, behind, IDENTITY, 100, 100)).toEqual([]);
  });
});
