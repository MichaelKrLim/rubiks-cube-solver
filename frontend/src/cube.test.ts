import { describe, it, expect, test } from "vitest";
import { createSolvedCube, doAlgorithm } from "./cube";
import { convertToStateString, SOLVED } from "./stateConversion";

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

    expect(convertToStateString(cube)).toEqual(SOLVED);
  });

  it("gives the solved cube when undoing a move", () => {
    let cube = createSolvedCube();

    cube = doAlgorithm({ state: cube, notation: "Rr" });

    expect(convertToStateString(cube)).toEqual(SOLVED);
  });

  test.for([
    { alg: "RUru", moves: 6 },
    { alg: "BDbd", moves: 6 },
    { alg: "R", moves: 4 },
    { alg: "U", moves: 4 },
    { alg: "D", moves: 4 },
    { alg: "RUrurFRRuruRUrf", moves: 2 },
  ])("gives the solved cube when doing $alg $moves times", ({ alg, moves }) => {
    let cube = createSolvedCube();

    for (let i = 0; i < moves; i++) {
      cube = doAlgorithm({ state: cube, notation: alg });
    }

    expect(convertToStateString(cube)).toEqual(SOLVED);
  });
});
