import type { Candidate, CubeFace, Palette, RawFace } from "../types";
import { rgbToLab, deltaE } from "./colour";

export function buildPalette(scannedState: Record<CubeFace, RawFace>): Palette {
  const palette = Object.fromEntries(
    Object.entries(scannedState).map(([face, rawface]) => {
      // index 4 is the centre
      return [face, rgbToLab(rawface[4])];
    }),
  ) as Palette;

  return palette;
}

export function classifyCube(
  scannedState: Record<CubeFace, RawFace>,
): Record<CubeFace, CubeFace[]> {
  const palette = buildPalette(scannedState);

  const createEmptyFace = (): (CubeFace | undefined)[] =>
    Array.from({ length: 9 }, () => undefined);

  const result: Record<CubeFace, (CubeFace | undefined)[]> = {
    U: createEmptyFace(),
    F: createEmptyFace(),
    R: createEmptyFace(),
    B: createEmptyFace(),
    L: createEmptyFace(),
    D: createEmptyFace(),
  };

  const capacity: Record<CubeFace, number> = {
    U: 9,
    F: 9,
    R: 9,
    B: 9,
    L: 9,
    D: 9,
  };

  Object.keys(scannedState).forEach((face) => {
    const f = face as CubeFace;
    // set the centre as we know what colour that is
    result[f][4] = f;
    capacity[f]--;
  });

  const candidates: Candidate[] = [];

  Object.entries(scannedState).forEach(([face, rawFace]) => {
    for (const [i, rgb] of rawFace.entries()) {
      if (i == 4) {
        continue;
      }
      const stickerLab = rgbToLab(rgb);
      Object.entries(palette).forEach(([centreFace, centreLab]) => {
        const f = face as CubeFace;
        const cf = centreFace as CubeFace;
        candidates.push({
          face: f,
          index: i,
          centreFace: cf,
          distance: deltaE(stickerLab, centreLab),
        });
      });
    }
  });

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

  const finalResult: Record<CubeFace, CubeFace[]> = Object.fromEntries(
    Object.entries(result).map(([face, faceList]) => {
      const newList = faceList.map((sticker) => {
        if (sticker === undefined) {
          throw new Error("not all places were filled");
        }
        return sticker;
      });
      return [face, newList];
    }),
  ) as Record<CubeFace, CubeFace[]>;

  return finalResult;
}
