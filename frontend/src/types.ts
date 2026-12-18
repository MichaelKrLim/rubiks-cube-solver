import { Vector3, type Quaternion } from "three";

export const CUBE_FACES = ["U", "F", "R", "B", "L", "D"] as const;
export type CubeFace = (typeof CUBE_FACES)[number];
export const STICKER_COLOURS = ["G", "R", "B", "O", "W", "Y"] as const;
export type StickerColour = (typeof STICKER_COLOURS)[number];
export type Sticker = {
  face: CubeFace;
  colour: StickerColour;
};

export const faceColourMap: Record<CubeFace, StickerColour> = {
  U: "W",
  F: "G",
  R: "R",
  B: "B",
  L: "O",
  D: "Y",
};

export interface SingleCubeState {
  position: [number, number, number];
  homePosition: [number, number, number];
  rotation: Quaternion;
}

export interface ActiveMove {
  axis: 0 | 1 | 2;
  layer: -1 | 0 | 1;
  direction: 1 | -1;
}

export const axes = [
  new Vector3(1, 0, 0),
  new Vector3(0, 1, 0),
  new Vector3(0, 0, 1),
];

// each face has 9 colours, index 4 is always the centre
export type RawFace = [RGB, RGB, RGB, RGB, RGB, RGB, RGB, RGB, RGB];

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface Lab {
  l: number;
  a: number;
  b: number;
}

// map the face to the Lab colour of its centre
export type Palette = Record<CubeFace, Lab>;

export interface Candidate {
  face: CubeFace;
  index: number;
  centreFace: CubeFace;
  distance: number;
}

export type FaceMap<T> = Record<CubeFace, T>;

export type ScanResult = Record<CubeFace, StickerColour[]>;
