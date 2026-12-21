import { describe, it, expect, test } from "vitest";
import { createSolvedCube, doAlgorithm, mapFaces } from "./cube";
import {
  convertToStateString,
  convertScanToCubeState,
  SOLVED,
} from "./stateConversion";
import {
  STATE_STRING_FACES,
  type ScanResult,
  type StickerColour,
} from "./types";

describe("exportState", () => {
  it("returns the solved string when solved", () => {
    const cube = createSolvedCube();
    expect(convertToStateString(cube)).toEqual(SOLVED);
  });

  it("returns the expected string when R side is turned", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "R" });

    expect(convertToStateString(cube)).toEqual(
      "GGYGGYGGYOOOOOOOOOWBBWBBWBBRRRRRRRRRWWGWWGWWGYYBYYBYYB",
    );
  });

  it("returns the expected string when F side is turned", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "F" });

    expect(convertToStateString(cube)).toEqual(
      "GGGGGGGGGOOYOOYOOYBBBBBBBBBWRRWRRWRRWWWWWWOOORRRYYYYYY",
    );
  });

  it("returns the expected string when RU is carried out", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "RU" });

    expect(convertToStateString(cube)).toEqual(
      "RRRGGYGGYGGYOOOOOOOOOWBBWBBWBBRRRRRRWWWWWWGGGYYBYYBYYB",
    );
  });

  it("returns the expected strings at each stage when doing R then U", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "R" });

    expect(convertToStateString(cube)).toEqual(
      "GGYGGYGGYOOOOOOOOOWBBWBBWBBRRRRRRRRRWWGWWGWWGYYBYYBYYB",
    );

    cube = doAlgorithm({ state: cube, notation: "U" });

    expect(convertToStateString(cube)).toEqual(
      "RRRGGYGGYGGYOOOOOOOOOWBBWBBWBBRRRRRRWWWWWWGGGYYBYYBYYB",
    );
  });
});

function stateStringToScanResult(state: string): ScanResult {
  return mapFaces((face) => {
    const start = STATE_STRING_FACES.indexOf(face) * 9;
    const faceList: StickerColour[] = Array.from(
      state.slice(start, start + 9),
    ).map((sticker) => {
      const colour = sticker as StickerColour;
      return colour;
    }) as StickerColour[];

    return faceList;
  });
}

describe("importScannedState", () => {
  it("imports a solved cube string", () => {
    const state = stateStringToScanResult(SOLVED);
    const cube = convertScanToCubeState(state);
    expect(convertToStateString(cube)).toEqual(SOLVED);
  });

  test.for(["RUF", "RURU", "FB", "RUrurFRRuruRUrf"])(
    "imports %s as expected",
    (notation) => {
      const original = doAlgorithm({
        state: createSolvedCube(),
        notation: notation,
      });

      const exported = convertToStateString(original);

      const state = stateStringToScanResult(exported);
      const cube = convertScanToCubeState(state);

      original.forEach((originalPiece) => {
        const match = cube.find(
          (piece) =>
            piece.position.join(",") === originalPiece.position.join(","),
        );
        expect(match?.homePosition).toEqual(originalPiece.homePosition);
      });

      expect(convertToStateString(cube)).toEqual(exported);
    },
  );

  test.for([
    {
      stateString: "RBGYGGWBOBYYWOBWOORBWOBGORGWYBRRWYOYOWYRWGGROBRBGYYRWG",
      name: "red and orange swapped",
    },
    {
      stateString: "GGWGGGGGGOOOOOOOOOBBBBBBBBBRRRRRRRRRWWWWWWWWGYYYYYYYYY",
      name: "corner stickers swapped",
    },
    {
      stateString: "GGGGGGGGGOOOOOOOOOBBBBBBBBBRGRRRRRRRWWWWWWWWWYYYYYYYYY",
      name: "two white/green edges",
    },
  ])("throws on $name", ({ stateString }) => {
    const state = stateStringToScanResult(stateString);
    expect(() => convertScanToCubeState(state)).toThrow();
  });

  it("doesn't throw on a valid cube", () => {
    const state = stateStringToScanResult(SOLVED);
    expect(() => convertScanToCubeState(state)).not.toThrow();
  });
});
