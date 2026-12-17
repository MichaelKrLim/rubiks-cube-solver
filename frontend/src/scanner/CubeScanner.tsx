import { useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { GridOverlay } from "./GridOverlay";
import { useCamera } from "./useCamera";
import { captureFrame } from "./captureFrame";

import { rawScanDatafB } from "./fake";
import {
  CUBE_FACES,
  type CubeFace,
  type RawFace,
  type RGB,
  type StickerColour,
} from "../types";
import { classifyCube } from "./classify";
import {
  isComplete,
  classifiedToCubeState,
  getStringStateFromClassified,
} from "../cube";

function stickerToRgbCss(sticker: RGB) {
  return `rgba(${sticker.r}, ${sticker.g}, ${sticker.b}, 1)`;
}

export function CubeScanner() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { videoRef, isStreaming, startCamera, stopCamera } = useCamera();
  const [scannedState, setScannedState] = useState<
    Partial<Record<CubeFace, RawFace>>
  >({});
  const [facesToScan, setFacesToScan] = useState<CubeFace[]>([...CUBE_FACES]);
  const [errors, setErrors] = useState<string[]>([]);
  const [classifiedCubeState, setClassifiedCubeState] = useState<Record<
    CubeFace,
    StickerColour[]
  > | null>(null);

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

    setFacesToScan((f) => f.slice(1));

    console.log(currentSide, {
      ...scannedState,
      [currentSide]: frameRGB,
    });
  }

  function doClassify() {
    setErrors([]);
    setClassifiedCubeState(null);
    if (!isComplete(scannedState)) {
      setErrors(["Scan all six faces before classifying"]);
      return;
    }

    const classifiedState = classifyCube(scannedState);

    const cubeState = classifiedToCubeState(classifiedState);

    setClassifiedCubeState(cubeState);
  }

  return (
    <div className="flex flex-col gap-2 items-center bg-black p-4 rounded-3xl min-w-200 min-h-100 ">
      {isStreaming && (
        <p className="text-foreground">
          Position side {currentSide} inside the grid
        </p>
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

      {!isStreaming && (
        <p className="text-foreground">Start the camera to scan</p>
      )}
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
              setScannedState(rawScanDatafB);

              setFacesToScan([]);
            }}
            disabled={facesToScan.length < 1}
          >
            Load Test Scan
          </Button>
          <Button onClick={doClassify} disabled={facesToScan.length > 0}>
            Classify
          </Button>
        </div>
      )}

      {errors &&
        errors.map((error, i) => (
          <p key={i} className="text-red-400">
            {error}
          </p>
        ))}

      <div className="flex flex-row flex-wrap gap-2">
        {Object.entries(scannedState).map(([face, rawFace], i) => {
          return (
            <div key={face} className="flex flex-col items-center gap-2">
              <p className="text-foreground">{face}</p>
              <div className="grid grid-rows-3 grid-cols-3">
                {rawFace.map((sticker, j) => {
                  const f = face as CubeFace;
                  return (
                    <div
                      key={`${i}-${j}`}
                      className="w-5 h-5 flex items-center justify-center"
                      style={{ backgroundColor: stickerToRgbCss(sticker) }}
                    >
                      <p> {classifiedCubeState?.[f][j]}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {classifiedCubeState && (
        <p className="text-foreground">
          {getStringStateFromClassified(classifiedCubeState)}
        </p>
      )}
    </div>
  );
}
