import type { RGB } from "three";
import {
  type Lab,
  type CubeFace,
  type RawFace,
  type Candidate,
  CUBE_FACES,
  type StickerColour,
  faceColourMap,
  type Palette,
} from "../types";

// euclidean distance in CIELAB space
export function deltaE(lab1: Lab, lab2: Lab): number {
  return Math.sqrt(
    Math.pow((lab1.l - lab2.l) * 0.5, 2) +
      Math.pow(lab1.a - lab2.a, 2) +
      Math.pow(lab1.b - lab2.b, 2),
  );
}

// converts sRGB (0-255) to CIELAB for accurate human-eye colour comparison
export function rgbToLab({ r, g, b }: RGB): Lab {
  let rLin = r / 255;
  let gLin = g / 255;
  let bLin = b / 255;

  rLin = rLin > 0.04045 ? Math.pow((rLin + 0.055) / 1.055, 2.4) : rLin / 12.92;
  gLin = gLin > 0.04045 ? Math.pow((gLin + 0.055) / 1.055, 2.4) : gLin / 12.92;
  bLin = bLin > 0.04045 ? Math.pow((bLin + 0.055) / 1.055, 2.4) : bLin / 12.92;

  const x = (rLin * 0.4124 + gLin * 0.3576 + bLin * 0.1805) / 0.95047;
  const y = (rLin * 0.2126 + gLin * 0.7152 + bLin * 0.0722) / 1.0;
  const z = (rLin * 0.0193 + gLin * 0.1192 + bLin * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

  return {
    l: 116 * f(y) - 16,
    a: 500 * (f(x) - f(y)),
    b: 200 * (f(y) - f(z)),
  };
}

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

export function isComplete(
  state: Partial<Record<CubeFace, RawFace>>,
): state is Record<CubeFace, RawFace> {
  return CUBE_FACES.every((face) => state[face] !== undefined);
}

export function getStringStateFromClassified(
  classified: Record<CubeFace, StickerColour[]>,
): string {
  return CUBE_FACES.map((face) => {
    return classified[face].join("");
  }).join("");
}

export function classifiedToCubeState(
  classifiedState: Record<CubeFace, CubeFace[]>,
) {
  return Object.fromEntries(
    CUBE_FACES.map((face) => {
      return [
        face,
        classifiedState[face].map((centreFace) => {
          return faceColourMap[centreFace];
        }),
      ];
    }),
  ) as Record<CubeFace, StickerColour[]>;
}
