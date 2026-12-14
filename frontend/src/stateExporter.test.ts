import { describe, it, expect } from "vitest";
import { createSolvedCube, doAlgorithm } from "./cube";
import { exportState, SOLVED } from "./stateExporter";

describe("exportState", () => {
  it("returns the solved string when solved", () => {
    const cube = createSolvedCube();
    expect(exportState(cube)).toEqual(SOLVED);
  });

  it("returns the expected string when R side is turned", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "R" });

    expect(exportState(cube)).toEqual(
      "GGYGGYGGYOOOOOOOOOWBBWBBWBBRRRRRRRRRWWGWWGWWGYYBYYBYYB",
    );
  });

  it("returns the expected string when F side is turned", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "F" });

    expect(exportState(cube)).toEqual(
      "GGGGGGGGGOOYOOYOOYBBBBBBBBBWRRWRRWRRWWWWWWOOORRRYYYYYY",
    );
  });

  it("returns the expected string when RU is carried out", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "RU" });

    expect(exportState(cube)).toEqual(
      "RRRGGYGGYGGYOOOOOOOOOWBBWBBWBBRRRRRRWWWWWWGGGYYBYYBYYB",
    );
  });
});
