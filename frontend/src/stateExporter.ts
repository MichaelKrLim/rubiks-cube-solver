import { Vector3 } from "three";
import type { SingleCubeState } from "./types";

// front / left / right / back: read as if you turned the cube to look at that face.
// top: looking down at it, the edge next to back is the top row.
// bottom: looking up at it, the edge next to front is the top row.

export const SOLVED = "GGGGGGGGGOOOOOOOOOBBBBBBBBBRRRRRRRRRWWWWWWWWWYYYYYYYYY";

export interface FaceVectors {
  normal: Vector3; // direction the face points
  right: Vector3; // direction from left to right
  down: Vector3; // direction from top to bottom
}

const front: FaceVectors = {
  normal: new Vector3(0, 0, 1),
  right: new Vector3(1, 0, 0),
  down: new Vector3(0, -1, 0),
};

const left: FaceVectors = {
  normal: new Vector3(-1, 0, 0),
  right: new Vector3(0, 0, 1),
  down: new Vector3(0, -1, 0),
};

const right: FaceVectors = {
  normal: new Vector3(1, 0, 0),
  right: new Vector3(0, 0, -1),
  down: new Vector3(0, -1, 0),
};

const back: FaceVectors = {
  normal: new Vector3(0, 0, -1),
  right: new Vector3(-1, 0, 0),
  down: new Vector3(0, -1, 0),
};

const top: FaceVectors = {
  normal: new Vector3(0, 1, 0),
  right: new Vector3(1, 0, 0),
  down: new Vector3(0, 0, 1),
};

const bottom: FaceVectors = {
  normal: new Vector3(0, -1, 0),
  right: new Vector3(1, 0, 0),
  down: new Vector3(0, 0, -1),
};

const faces = [front, left, back, right, top, bottom];

const directionColourMap = new Map<string, string>();
directionColourMap.set("1,0,0", "R");
directionColourMap.set("-1,0,0", "O");
directionColourMap.set("0,1,0", "W");
directionColourMap.set("0,-1,0", "Y");
directionColourMap.set("0,0,1", "G");
directionColourMap.set("0,0,-1", "B");

export function exportState(state: SingleCubeState[]) {
  const colours = [];

  for (const face of faces) {
    for (const r of [-1, 0, 1]) {
      for (const c of [-1, 0, 1]) {
        const faceNormal = face.normal.clone();
        const position = faceNormal
          .addScaledVector(face.right, c)
          .addScaledVector(face.down, r);

        const cube = state.find((cube) =>
          new Vector3(...cube.position).equals(position),
        );

        if (cube == undefined) {
          throw new Error("can't find cube");
        }

        const cubeRotation = cube.rotation.clone().invert();

        const homeDirection = face.normal.clone().applyQuaternion(cubeRotation);

        const roundedHomeDirection = new Vector3(
          Math.round(homeDirection.x),
          Math.round(homeDirection.y),
          Math.round(homeDirection.z),
        );

        const faceColour = directionColourMap.get(
          roundedHomeDirection.toArray().join(","),
        );

        if (faceColour == undefined) {
          throw new Error("can't find faceColour");
        }

        colours.push(faceColour);
      }
    }
  }

  const finalState = colours.join("");

  if (finalState.length !== 54) {
    throw new Error("export length is not 54");
  }
  return finalState;
}
