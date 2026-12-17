import type { RawFace } from "../types";

const SAMPLING_PADDING_PX = 30;

function getMedianOfArray(data: number[]) {
  data.sort((a, b) => a - b);
  return data[Math.floor(data.length / 2)];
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
        cellSize - 2 * SAMPLING_PADDING_PX,
        cellSize - 2 * SAMPLING_PADDING_PX,
      ).data;

      const rs: number[] = [];
      const gs: number[] = [];
      const bs: number[] = [];

      for (let i = 0; i < cellData.length; i += 4) {
        rs.push(cellData[i]);
        gs.push(cellData[i + 1]);
        bs.push(cellData[i + 2]);
      }

      faceColours[i] = {
        r: getMedianOfArray(rs),
        g: getMedianOfArray(gs),
        b: getMedianOfArray(bs),
      };
      i++;
    }
  }
  return faceColours;
}
