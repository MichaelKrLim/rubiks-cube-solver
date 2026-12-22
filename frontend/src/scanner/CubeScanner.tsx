import { useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { GridOverlay } from "./GridOverlay";
import { useCamera } from "./useCamera";
import { captureFrame } from "./captureFrame";

import { rawScanDatafB } from "./fake";
import {
  CUBE_FACES,
  faceAlignmentMessageMap,
  type CubeFace,
  type RawFace,
  type ScanResult,
} from "../types";
import { classifyCube } from "./classify";
import {
  isScannedStateComplete,
  classifiedToCubeState,
  getStringStateFromClassified,
} from "../cube";
import { FacePreview } from "./FacePreview";

export function CubeScanner({
  onReset,
  onImport,
}: {
  onReset: () => void;
  onImport: (scanResult: ScanResult) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { videoRef, isStreaming, startCamera, stopCamera } = useCamera();
  const [scannedState, setScannedState] = useState<
    Partial<Record<CubeFace, RawFace>>
  >({});
  const [facesToScan, setFacesToScan] = useState<CubeFace[]>([...CUBE_FACES]);
  const [errors, setErrors] = useState<string[]>([]);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const currentSide = facesToScan[0];

  function doCapture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    const frameRGB = captureFrame({
      video,
      canvas,
    });

    if (!frameRGB) return;

    setScannedState((s) => ({
      ...s,
      [currentSide]: frameRGB,
    }));
    setScanResult(null);

    setFacesToScan((f) => f.slice(1));

    console.log(currentSide, {
      ...scannedState,
      [currentSide]: frameRGB,
    });
  }

  function doClassify() {
    setErrors([]);
    setScanResult(null);
    if (!isScannedStateComplete(scannedState)) {
      setErrors(["Scan all six faces before classifying"]);
      return;
    }

    const classifiedState = classifyCube(scannedState);

    const scanResult = classifiedToCubeState(classifiedState);

    setScanResult(scanResult);
  }

  return (
    <div className="flex flex-col gap-4 items-center bg-black p-4 rounded-3xl">
      {isStreaming ? (
        facesToScan.length < 1 ? (
          <p className="text-foreground">Scan complete</p>
        ) : (
          <p className="text-foreground">
            Position side {currentSide} ({faceAlignmentMessageMap[currentSide]})
            inside the grid
          </p>
        )
      ) : (
        <p className="text-foreground">Start the camera to scan</p>
      )}
      <div className="relative w-fit h-fit flex flex-col">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-64 h-64 object-cover -scale-x-100 rounded-xl"
        ></video>
        {isStreaming && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center mix-blend-hard-light">
            <GridOverlay />
          </div>
        )}
      </div>

      {/* hidden canvas for getting the pixels */}
      <canvas ref={canvasRef} className="hidden" />

      {!isStreaming ? (
        <Button onClick={startCamera}>Start Camera</Button>
      ) : (
        <div className="flex flex-row gap-2">
          <Button onClick={stopCamera}>Stop Camera</Button>
          <Button onClick={doCapture} disabled={facesToScan.length < 1}>
            Scan Side
          </Button>
          <Button
            onClick={() => {
              setScannedState({});
              setScanResult(null);
              setFacesToScan([...CUBE_FACES]);
              onReset();
            }}
            disabled={facesToScan.length == CUBE_FACES.length}
          >
            Reset
          </Button>
          <Button
            onClick={doClassify}
            disabled={facesToScan.length > 0 || scanResult !== null}
          >
            Classify
          </Button>

          <Button
            onClick={() => {
              if (scanResult) {
                onImport(scanResult);
              }
            }}
            disabled={!scanResult}
          >
            Import
          </Button>
        </div>
      )}

      {errors &&
        errors.map((error, i) => (
          <p key={i} className="text-red-400">
            {error}
          </p>
        ))}

      {Object.keys(scannedState).length > 0 && (
        <div className="flex flex-row flex-wrap gap-2">
          {CUBE_FACES.map((face) => {
            const stickers = scannedState[face];
            if (!stickers) {
              return null;
            }
            return (
              <FacePreview
                key={face}
                face={face}
                stickers={stickers}
                scanResult={scanResult}
              />
            );
          })}
        </div>
      )}
      {scanResult && (
        <p className="text-foreground">
          {getStringStateFromClassified(scanResult)}
        </p>
      )}
    </div>
  );
}
