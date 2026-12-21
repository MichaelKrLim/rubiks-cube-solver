import { describe, expect, test } from "vitest";
import {
  expectedOutputfB,
  expectedOutputScramble,
  rawScanData2fB,
  rawScanDatafB,
  rawScanDataScramble,
} from "./fake";
import { classifyCube } from "./classify";
import { classifiedToCubeState, getStringStateFromClassified } from "../cube";

describe("classifyCube", () => {
  test.for([
    { data: rawScanDatafB, expected: expectedOutputfB },
    { data: rawScanData2fB, expected: expectedOutputfB },
    { data: rawScanDataScramble, expected: expectedOutputScramble },
  ])("correctly classifies the test data", ({ data, expected }) => {
    const classified = classifyCube(data);
    const scanResult = classifiedToCubeState(classified);
    expect(getStringStateFromClassified(scanResult)).toEqual(expected);
  });
});
