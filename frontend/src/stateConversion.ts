import { Matrix4, Quaternion, Vector3 } from "three";
import {
  colourDirectionMap,
  directionColourMap,
  STATE_STRING_FACES,
  type CubeFace,
  type ScanResult,
  type SingleCubeState,
  type StickerColour,
} from "./types";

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

const faceVectors: Record<CubeFace, FaceVectors> = {
  F: front,
  L: left,
  B: back,
  R: right,
  U: top,
  D: bottom,
};

export function convertToStateString(state: SingleCubeState[]) {
  const colours = [];

  for (const face of STATE_STRING_FACES) {
    const faceVector = faceVectors[face];
    for (const r of [-1, 0, 1]) {
      for (const c of [-1, 0, 1]) {
        const faceNormal = faceVector.normal.clone();
        const position = faceNormal
          .addScaledVector(faceVector.right, c)
          .addScaledVector(faceVector.down, r);

        const cube = state.find((cube) =>
          new Vector3(...cube.position).equals(position),
        );

        if (cube == undefined) {
          throw new Error("can't find cube");
        }

        const cubeRotation = cube.rotation.clone().invert();

        const homeDirection = faceVector.normal
          .clone()
          .applyQuaternion(cubeRotation);

        const roundedHomeDirection = new Vector3(
          Math.round(homeDirection.x),
          Math.round(homeDirection.y),
          Math.round(homeDirection.z),
        );

        const faceColour =
          directionColourMap[roundedHomeDirection.toArray().join(",")];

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

interface PlacedSticker {
  normal: Vector3;
  colour: StickerColour;
}

interface ScannedPiece {
  position: Vector3;
  stickers: PlacedSticker[];
}

function getRotation(stickers: PlacedSticker[]): Quaternion {
  if (stickers.length == 1) {
    return new Quaternion();
  }
  const sticker1 = stickers[0];
  const sticker2 = stickers[1];

  const firstHome = new Vector3(...colourDirectionMap[sticker1.colour]);
  const secondHome = new Vector3(...colourDirectionMap[sticker2.colour]);
  const thirdHome = new Vector3().crossVectors(firstHome, secondHome);

  const axesToHome = new Matrix4().makeBasis(firstHome, secondHome, thirdHome);

  const firstCurrent = sticker1.normal.clone();
  const secondCurrent = sticker2.normal.clone();
  const thirdCurrent = new Vector3().crossVectors(firstCurrent, secondCurrent);

  const axesToCurrent = new Matrix4().makeBasis(
    firstCurrent,
    secondCurrent,
    thirdCurrent,
  );

  const homeToAxes = axesToHome.clone().invert();
  const homeToCurrent = axesToCurrent.clone().multiply(homeToAxes);

  return new Quaternion().setFromRotationMatrix(homeToCurrent);
}

export function convertScanToCubeState(state: ScanResult): SingleCubeState[] {
  const pieces: Record<string, ScannedPiece> = {};

  for (const face of STATE_STRING_FACES) {
    const faceVector = faceVectors[face];
    for (const r of [-1, 0, 1]) {
      for (const c of [-1, 0, 1]) {
        const faceNormal = faceVector.normal.clone();
        const position = faceNormal
          .addScaledVector(faceVector.right, c)
          .addScaledVector(faceVector.down, r);

        const positionKey = position.toArray().join(",");
        const index = (r + 1) * 3 + (c + 1);

        if (!pieces[positionKey]) {
          pieces[positionKey] = { position: position, stickers: [] };
        }
        const sticker = state[face][index];
        pieces[positionKey].stickers.push({
          normal: faceVector.normal,
          colour: sticker,
        });
      }
    }
  }

  const mappedPieces = Object.values(pieces).map((scannedPiece) => {
    const homePosition = new Vector3();
    scannedPiece.stickers.forEach((placedSticker) => {
      const stickerHomeDirection = new Vector3().fromArray(
        colourDirectionMap[placedSticker.colour],
      );
      homePosition.add(stickerHomeDirection);
    });

    return {
      position: scannedPiece.position.toArray(),
      homePosition: homePosition.toArray(),
      rotation: getRotation(scannedPiece.stickers),
    };
  });

  const homeList = mappedPieces.map((piece) => {
    const homeVec = new Vector3().fromArray(piece.homePosition);
    const posVec = new Vector3().fromArray(piece.position);
    const expectedPos = homeVec.applyQuaternion(piece.rotation).round();
    if (!expectedPos.equals(posVec)) {
      throw new Error("invalid cube: home + rotation doesn't equal position");
    }
    return piece.homePosition.join(",");
  });

  const homeSet = new Set(homeList);

  if (homeSet.size < homeList.length) {
    throw new Error("invalid cube: duplicate pieces from classifier");
  }
  return mappedPieces;
}
