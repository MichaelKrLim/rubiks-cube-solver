import { Vector3, Quaternion } from "three";
import { movesMap } from "./moves";
import {
  type SingleCubeState,
  type ActiveMove,
  axes,
  CUBE_FACES,
  type CubeFace,
  faceColourMap,
  type RawFace,
  type FaceMap,
  type ScanResult,
  STATE_STRING_FACES,
} from "./types";

export function createSolvedCube(): SingleCubeState[] {
  const positions: SingleCubeState[] = [];
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        if (!(x == 0 && y == 0 && z == 0)) {
          positions.push({
            position: [x, y, z],
            homePosition: [x, y, z],
            rotation: new Quaternion(),
          });
        }
      }
    }
  }
  return positions;
}

export function turn({
  state,
  activeMove,
}: {
  state: SingleCubeState[];
  activeMove: ActiveMove;
}): SingleCubeState[] {
  // axis is an index, 0=x, 1=y, 2=z

  const q = new Quaternion().setFromAxisAngle(
    axes[activeMove.axis],
    (Math.PI / 2) * activeMove.direction,
  ); // create the rotation based on the axis and direction

  return state.map((cube) => {
    if (cube.position[activeMove.axis] != activeMove.layer) {
      // if it's not on this layer, don't modify
      return cube;
    }

    // apply the position and rotation mutations
    const newPosition = new Vector3(...cube.position).applyQuaternion(q);
    const newRotation = cube.rotation.clone().premultiply(q);

    // round new position to avoid floating point issues
    return {
      ...cube,
      position: [
        Math.round(newPosition.x),
        Math.round(newPosition.y),
        Math.round(newPosition.z),
      ],
      rotation: newRotation,
    };
  });
}

// an algorithm is a list of moves to carry out, passed in as 'notation'
// this function carries out each move instantly (no animation), used mainly for tests
export function doAlgorithm({
  state,
  notation,
}: {
  state: SingleCubeState[];
  notation: string;
}): SingleCubeState[] {
  const moves = Array.from(notation).flatMap((notation) => {
    const move = movesMap.get(notation);
    if (move == undefined) {
      return [];
    }

    return [{ ...move }];
  });

  moves.forEach((move) => {
    state = turn({
      state: state,
      activeMove: move,
    });
  });

  return state;
}

export function isScannedStateComplete(
  state: Partial<Record<CubeFace, RawFace>>,
): state is Record<CubeFace, RawFace> {
  return CUBE_FACES.every((face) => state[face] !== undefined);
}

export function getStringStateFromClassified(classified: ScanResult): string {
  return STATE_STRING_FACES.map((face) => classified[face].join("")).join("");
}

export function classifiedToCubeState(
  classifiedState: Record<CubeFace, CubeFace[]>,
) {
  return mapFaces((face) =>
    classifiedState[face].map((centreFace) => {
      return faceColourMap[centreFace];
    }),
  );
}

export function mapFaces<T>(fn: (face: CubeFace) => T): FaceMap<T> {
  return Object.fromEntries(
    CUBE_FACES.map((face) => {
      return [face, fn(face)];
    }),
  ) as FaceMap<T>;
}
