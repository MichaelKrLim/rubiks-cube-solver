import { describe, expect, test } from "vitest";
import { expectedOutputfB, rawScanData2fB, rawScanDatafB } from "./fake";
import { classifyCube } from "./classify";
import { classifiedToCubeState, getStringStateFromClassified } from "../cube";

describe("classifyCube", () => {
  test.for([rawScanDatafB, rawScanData2fB])(
    "correctly classifies the test data",
    (scanData) => {
      const classified = classifyCube(scanData);
      const cubeState = classifiedToCubeState(classified);
      expect(getStringStateFromClassified(cubeState)).toEqual(expectedOutputfB);
    },
  );
});
