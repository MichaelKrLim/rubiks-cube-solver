import { useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { type RawFace } from "./scanner";
import { GridOverlay } from "./GridOverlay";
import { useCamera } from "./useCamera";
import { captureFrame } from "./captureFrame";
import type { CubeFace, StickerColour } from "../cube";
import { buildPalette, classifySticker, type RGB } from "./colour";
import { rawScanDatafB } from "./fake";

function stickerToRgbCss(sticker: RGB) {
  return `rgba(${sticker.r}, ${sticker.g}, ${sticker.b}, 1)`;
}

export function CubeScanner() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { videoRef, isStreaming, startCamera, stopCamera } = useCamera();
  const [scannedState, setScannedState] = useState<
    Partial<Record<CubeFace, RawFace>>
  >({});
  const [facesToScan, setFacesToScan] = useState<CubeFace[]>([
    "U",
    "F",
    "R",
    "B",
    "L",
    "D",
  ]);
  const [errors, setErrors] = useState<string[]>([]);
  const [classifiedColours, setClassifiedColours] = useState<string>("");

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
    setClassifiedColours("");
    const palette = buildPalette(scannedState);

    const cubeState = Object.entries(scannedState).map(([face, rawFace]) => {
      const faceColours = rawFace.map((sticker) => {
        const classified = classifySticker(sticker, palette);
        return classified.colour;
      });

      return faceColours;
    });
    const colourCount: Partial<Record<StickerColour, number>> = {};

    cubeState.forEach((face) => {
      face.forEach((sticker) => {
        if (!colourCount[sticker]) {
          colourCount[sticker] = 1;
        } else {
          colourCount[sticker] += 1;
        }
      });
    });

    Object.entries(colourCount).map(([colour, count]) => {
      if (count != 9) {
        const message = `count of colour ${colour} is ${count}: expected 9`;
        setErrors((e) => [...e, message]);
      }
    });

    const stateString = cubeState
      .map((face) => {
        return face.join("");
      })
      .join("");

    console.log(colourCount);
    console.log(stateString);
    setClassifiedColours(stateString);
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
          <Button onClick={doClassify} disabled={facesToScan.length != 0}>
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
                  return (
                    <div
                      key={`${i}-${j}`}
                      className="w-5 h-5 flex items-center justify-center"
                      style={{ backgroundColor: stickerToRgbCss(sticker) }}
                    >
                      <p> {classifiedColours[i * 9 + j]}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {classifiedColours && (
        <p className="text-foreground">{classifiedColours}</p>
      )}
    </div>
  );
}
