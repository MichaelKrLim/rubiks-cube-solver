import { type RGB } from "./colour";

const SAMPLING_PADDING_PX = 30;

// each face has 9 colours, index 4 is always the centre
export type RawFace = [RGB, RGB, RGB, RGB, RGB, RGB, RGB, RGB, RGB];

export interface ScannedCube {
  // keyed by face notation: R, L, F, etc
  faces: Record<string, RawFace>;
}

export function extractColours({
  canvas,
  ctx,
}: {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}): RawFace {
  const visibleSize = Math.min(canvas.width, canvas.height);
  const cropX = (canvas.width - visibleSize) / 2;
  const cropY = (canvas.height - visibleSize) / 2;

  const gridSize = visibleSize * 0.75;
  const gridStartX = cropX + (visibleSize - gridSize) / 2;
  const gridStartY = cropY + (visibleSize - gridSize) / 2;
  const cellSize = gridSize / 3;

  const faceColours: RawFace = [
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
    { r: 0, g: 0, b: 0 },
  ];

  let i = 0;
  for (const row of [0, 1, 2]) {
    for (const col of [0, 1, 2]) {
      const cellStartX = Math.floor(gridStartX + col * cellSize);
      const cellStartY = Math.floor(gridStartY + row * cellSize);
      const cellData = ctx.getImageData(
        cellStartX + SAMPLING_PADDING_PX,
        cellStartY + SAMPLING_PADDING_PX,
        cellSize - SAMPLING_PADDING_PX,
        cellSize - SAMPLING_PADDING_PX,
      ).data;

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;

      for (let i = 0; i < cellData.length; i += 4) {
        rSum += cellData[i];
        gSum += cellData[i + 1];
        bSum += cellData[i + 2];
      }

      const totalColours = cellData.length / 4;

      const rAvg = Math.round(rSum / totalColours);
      const gAvg = Math.round(gSum / totalColours);
      const bAvg = Math.round(bSum / totalColours);

      faceColours[i] = {
        r: rAvg,
        g: gAvg,
        b: bAvg,
      };
      i++;
    }
  }
  return faceColours;
}
