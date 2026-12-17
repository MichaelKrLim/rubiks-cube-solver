import type { RawFace } from "../types";
import { extractColours } from "./scanner";

export function captureFrame({
  video,
  canvas,
}: {
  video: HTMLVideoElement;
  canvas: HTMLCanvasElement;
}): RawFace | null {
  if (!video || !canvas || video.readyState < 2) return null;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.save();
  ctx.scale(-1, 1); // flip back after the video was in the html
  ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
  ctx.restore();
  console.log("Captured frame:", canvas.width, "x", canvas.height);
  return extractColours({ canvas, ctx });
}
