import { mapFaces } from "../cube";
import {
  CUBE_FACES,
  type Candidate,
  type CubeFace,
  type Palette,
  type RawFace,
} from "../types";
import { rgbToLab, deltaE } from "./colour";

export function buildPalette(scannedState: Record<CubeFace, RawFace>): Palette {
  return mapFaces((face) => rgbToLab(scannedState[face][4]));
}

export function classifyCube(
  scannedState: Record<CubeFace, RawFace>,
): Record<CubeFace, CubeFace[]> {
  const palette = buildPalette(scannedState);

  const createEmptyFace = (): (CubeFace | undefined)[] =>
    Array.from({ length: 9 }, () => undefined);

  const result = mapFaces(() => createEmptyFace());

  const capacity = mapFaces(() => 9);

  Object.keys(scannedState).forEach((face) => {
    const f = face as CubeFace;
    // set the centre as we know what colour that is
    result[f][4] = f;
    capacity[f]--;
  });

  const candidates: Candidate[] = [];

  for (const face of CUBE_FACES) {
    for (const [i, rgb] of scannedState[face].entries()) {
      if (i == 4) {
        continue;
      }
      const stickerLab = rgbToLab(rgb);
      for (const target of CUBE_FACES) {
        candidates.push({
          face: face,
          index: i,
          centreFace: target,
          distance: deltaE(stickerLab, palette[target]),
        });
      }
    }
  }

  const sortedCandidates = candidates.toSorted(
    (a, b) => a.distance - b.distance,
  );

  sortedCandidates.forEach((candidate) => {
    // check if not already assigned
    if (result[candidate.face][candidate.index] === undefined) {
      // check if there is capacity for this colour
      if (capacity[candidate.centreFace] > 0) {
        result[candidate.face][candidate.index] = candidate.centreFace;
        capacity[candidate.centreFace]--;
      }
    }
  });

  return mapFaces((face) => {
    const newList = result[face].map((sticker) => {
      if (sticker === undefined) {
        throw new Error("not all places were filled");
      }
      return sticker;
    });
    return newList;
  });
}
