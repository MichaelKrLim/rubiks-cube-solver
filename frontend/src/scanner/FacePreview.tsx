import type { CubeFace, RawFace, ScanResult } from "../types";
import { stickerToRgbCss } from "./colour";

export function FacePreview({
  face,
  stickers,
  scanResult,
}: {
  face: CubeFace;
  stickers: RawFace;
  scanResult: ScanResult | null;
}) {
  return (
    <div key={face} className="flex flex-col items-center gap-2">
      <p className="text-foreground">{face}</p>
      <div className="grid grid-rows-3 grid-cols-3">
        {stickers.map((sticker, j) => {
          return (
            <div
              key={j}
              className="w-5 h-5 flex items-center justify-center"
              style={{ backgroundColor: stickerToRgbCss(sticker) }}
            >
              <p>{scanResult?.[face][j]}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
