import { describe, it, expect } from "vitest";
import { createSolvedCube, doAlgorithm } from "./cube";
import { exportState, SOLVED } from "./stateExporter";

describe("createSolvedCube", () => {
  it("has 26 pieces", () => {
    expect(createSolvedCube()).toHaveLength(26);
  });
});

describe("doAlgorithm", () => {
  it("gives the solved cube when turned 4 times", () => {
    let cube = createSolvedCube();

    for (let i = 0; i < 4; i++) {
      cube = doAlgorithm({ state: cube, notation: "R" });
    }

    expect(exportState(cube)).toEqual(SOLVED);
  });

  it("gives the solved cube when undoing a move", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "Rr" });

    expect(exportState(cube)).toEqual(SOLVED);
  });

  it("gives the solved cube when doing RUru 6 times", () => {
    let cube = createSolvedCube();
    const alg = "RUru";

    for (let i = 0; i < 6; i++) {
      cube = doAlgorithm({ state: cube, notation: alg });
    }

    expect(exportState(cube)).toEqual(SOLVED);
  });

  it("gives the solved cube when doing T perm twice", () => {
    let cube = createSolvedCube();
    const tperm = "RUrurFRRuruRUrf";

    cube = doAlgorithm({ state: cube, notation: tperm });
    cube = doAlgorithm({ state: cube, notation: tperm });

    expect(exportState(cube)).toEqual(SOLVED);
  });
});
