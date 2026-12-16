import { faceColourMap, type CubeFace, type Sticker } from "../cube";
import type { RawFace } from "./scanner";

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface Lab {
  l: number;
  a: number;
  b: number;
}

// map the face to the Lab colour of its centre
type Palette = Record<CubeFace, Lab>;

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

export function classifySticker(rgb: RGB, palette: Palette): Sticker {
  const labSticker = rgbToLab(rgb);

  const paletteRanking = Object.fromEntries(
    Object.entries(palette).map(([face, lab]) => {
      return [face, deltaE(labSticker, lab)];
    }),
  );

  const sorted = Object.entries(paletteRanking).sort(
    ([, deltaE_a], [, deltaE_b]) => deltaE_a - deltaE_b,
  );
  const winningFace = sorted[0][0] as CubeFace;

  if (!winningFace) {
    throw new Error("couldn't classify sticker");
  }

  return {
    face: winningFace,
    colour: faceColourMap[winningFace],
  };
}
