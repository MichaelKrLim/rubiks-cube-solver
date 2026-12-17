import { describe, it, expect, test } from "vitest";
import {
  classifiedToCubeState,
  classifyCube,
  getStringStateFromClassified,
} from "./colour";
import { expectedOutputfB, rawScanData2fB, rawScanDatafB } from "./fake";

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
